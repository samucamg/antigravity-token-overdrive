<#
.SYNOPSIS
    Audita o inchaço de contexto em um diretório de projeto (PowerShell Core / Windows PowerShell).
.DESCRIPTION
    Detecta arquivos de configuração (GEMINI.md, CLAUDE.md, AGENTS.md, .geminiignore,
    mcp_config*.json, pastas/arquivos de regras) e servidores MCP declarados.
    Calcula contagem de arquivos, bytes totais e estimativa de tokens (bytes / 4).
.PARAMETER Target
    Caminho do diretório a ser auditado (padrão: diretório atual).
.PARAMETER AsJson
    Retorna o relatório formatado estritamente em JSON.
#>

param(
    [Parameter(Position=0)]
    [string]$Target = ".",
    [switch]$AsJson
)

$ErrorActionPreference = "Stop"

$FixedDisclaimer = "Um arquivo configurado não prova que foi enviado ao modelo."
$EstimationExplanation = "Estimativa baseada na heurística padrão de 1 token a cada ~4 bytes (UTF-8). O valor real varia com o tokenizer do modelo."

$ConfigPatterns = @(
    "GEMINI.md",
    "CLAUDE.md",
    "AGENTS.md",
    ".geminiignore",
    "mcp_config*.json"
)

function Mask-Secret([string]$Value) {
    if ([string]::IsNullOrEmpty($Value)) { return "***" }
    if ($Value.Length -le 8) { return "***" }
    return "$($Value.Substring(0, 3))...***"
}

function Test-SecretKey([string]$Key) {
    return $Key -match '(?i)(api[-_]?key|secret|password|token|bearer|auth|credential)'
}

function Mask-ObjectSecrets($Obj) {
    if ($null -eq $Obj) { return $null }
    if ($Obj -is [System.Collections.IDictionary]) {
        $masked = [ordered]@{}
        foreach ($k in $Obj.Keys) {
            $v = $Obj[$k]
            if (Test-SecretKey $k) {
                if ($v -is [string]) {
                    $masked[$k] = Mask-Secret $v
                } else {
                    $masked[$k] = "***"
                }
            } else {
                $masked[$k] = Mask-ObjectSecrets $v
            }
        }
        return [PSCustomObject]$masked
    }
    elseif ($Obj -is [System.Management.Automation.PSCustomObject]) {
        $masked = [ordered]@{}
        foreach ($prop in $Obj.psobject.properties) {
            $k = $prop.Name
            $v = $prop.Value
            if (Test-SecretKey $k) {
                if ($v -is [string]) {
                    $masked[$k] = Mask-Secret $v
                } else {
                    $masked[$k] = "***"
                }
            } else {
                $masked[$k] = Mask-ObjectSecrets $v
            }
        }
        return [PSCustomObject]$masked
    }
    elseif ($Obj -is [System.Collections.IEnumerable] -and $Obj -isnot [string]) {
        $arr = [System.Collections.Generic.List[object]]::new()
        foreach ($elem in $Obj) {
            $arr.Add((Mask-ObjectSecrets $elem))
        }
        return ,($arr.ToArray())
    }
    return $Obj
}

$ResolvedPath = (Resolve-Path $Target).Path
if (-not (Test-Path $ResolvedPath)) {
    Write-Error "Diretório não encontrado: $Target"
    exit 1
}

$TotalFiles = 0
$TotalBytes = 0
$DeclaredConfigFiles = [System.Collections.Generic.List[PSCustomObject]]::new()
$McpServersDeclared = [ordered]@{}

$AllFiles = Get-ChildItem -Path $ResolvedPath -Recurse -File -Force

foreach ($file in $AllFiles) {
    $TotalFiles++
    $fileSize = [int]$file.Length
    $TotalBytes += $fileSize

    $relPath = $file.FullName.Substring($ResolvedPath.Length).TrimStart([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
    $normRelPath = $relPath -replace '\\', '/'

    $isRulesDir = $normRelPath -match '^(?:\.rules|rules)/'

    $isConfig = $false
    foreach ($pat in $ConfigPatterns) {
        if ($file.Name -like $pat) {
            $isConfig = $true
            break
        }
    }

    if ($isConfig -or $isRulesDir) {
        $est = [int][Math]::Round([double]$fileSize / 4.0)
        $DeclaredConfigFiles.Add([PSCustomObject]@{
            path = $normRelPath
            bytes = $fileSize
            estimated_tokens = $est
        })
    }

    if ($file.Name -like "mcp_config*.json") {
        try {
            $jsonContent = Get-Content -Path $file.FullName -Raw -Encoding utf8
            $data = $jsonContent | ConvertFrom-Json
            if ($data.mcpServers) {
                foreach ($srvName in $data.mcpServers.psobject.properties.name) {
                    $srvDef = $data.mcpServers.$srvName
                    $maskedDef = Mask-ObjectSecrets $srvDef

                    $envKeys = [System.Collections.Generic.List[string]]::new()
                    if ($srvDef.env) {
                        foreach ($ep in $srvDef.env.psobject.properties.name) {
                            $envKeys.Add($ep)
                        }
                    }

                    $rawArgs = [System.Collections.Generic.List[string]]::new()
                    if ($maskedDef.args) {
                        foreach ($a in $maskedDef.args) {
                            $rawArgs.Add([string]$a)
                        }
                    }

                    $McpServersDeclared[$srvName] = [ordered]@{
                        source_file = $normRelPath
                        command = if ($maskedDef.command) { [string]$maskedDef.command } else { "" }
                        args = $rawArgs.ToArray()
                        env_keys = $envKeys.ToArray()
                        masked_env = if ($maskedDef.env) { $maskedDef.env } else { [ordered]@{} }
                    }
                }
            }
        } catch {
            $McpServersDeclared["error_parsing_$($file.Name)"] = [ordered]@{
                source_file = $normRelPath
                error = $_.Exception.Message
            }
        }
    }
}

# Ordenação ordinal estrita compatível com Python
$SortedConfigFiles = @($DeclaredConfigFiles | Sort-Object { $_.path } -Culture "" -CaseSensitive:$false)

$EstimatedTokens = [int][Math]::Round([double]$TotalBytes / 4.0)

$Report = [ordered]@{
    target_directory = $ResolvedPath -replace '\\', '/'
    total_files = [int]$TotalFiles
    total_bytes = [int]$TotalBytes
    estimated_tokens = $EstimatedTokens
    token_estimation_rule = "bytes / 4"
    token_estimation_explanation = $EstimationExplanation
    disclaimer = $FixedDisclaimer
    declared_config_files = $SortedConfigFiles
    mcp_servers_declared = $McpServersDeclared
}

if ($AsJson) {
    $Report | ConvertTo-Json -Depth 10
} else {
    Write-Output "============================================================"
    Write-Output "AUDITORIA DE INCHAÇO DE CONTEXTO"
    Write-Output "============================================================"
    Write-Output "Diretório auditado : $($Report.target_directory)"
    Write-Output "Total de arquivos   : $($Report.total_files)"
    Write-Output "Total de bytes      : $($Report.total_bytes) bytes"
    Write-Output "Estimativa de tokens: $($Report.estimated_tokens) tokens ($($Report.token_estimation_rule))"
    Write-Output "Nota da estimativa  : $($Report.token_estimation_explanation)"
    Write-Output "Aviso importante    : $($Report.disclaimer)"
    Write-Output "------------------------------------------------------------"
    Write-Output "Arquivos de configuração declarados ($($Report.declared_config_files.Count)):"
    foreach ($cf in $Report.declared_config_files) {
        Write-Output "  - $($cf.path) ($($cf.bytes) bytes, ~$($cf.estimated_tokens) tokens)"
    }
    Write-Output "------------------------------------------------------------"
    Write-Output "Servidores MCP declarados ($($Report.mcp_servers_declared.Count)):"
    foreach ($key in $Report.mcp_servers_declared.Keys) {
        $det = $Report.mcp_servers_declared[$key]
        $envs = if ($det.env_keys) { $det.env_keys -join ", " } else { "nenhuma" }
        Write-Output "  - $key (origem: $($det.source_file)) | comando: $($det.command) | vars de ambiente: [$envs]"
    }
    Write-Output "============================================================"
}

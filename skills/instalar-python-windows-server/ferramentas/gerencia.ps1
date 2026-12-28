# Instala, testa, liga, diagnostica, atualiza e desliga. Chamado pelos .bat da pasta do programa.
param([Parameter(Mandatory)][ValidateSet('instalar','testar','ligar','desligar','diagnostico','atualizar')][string]$Acao)
$ErrorActionPreference = 'Stop'
$Raiz = Split-Path -Parent $PSScriptRoot
$Pacote = Get-Content (Join-Path $PSScriptRoot 'pacote.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$Tarefa = $Pacote.nome
$Py = Join-Path $Raiz '.venv\Scripts\python.exe'
function Bom($t) { Write-Host "  ok    $t" -ForegroundColor Green }
function Ruim($t) { Write-Host "  PAROU $t" -ForegroundColor Red }
function Tarefa-Atual { Get-ScheduledTask -TaskName $Tarefa -ErrorAction SilentlyContinue }
function Exige-Admin {
    $eu = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    if (-not $eu.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw 'Feche e abra de novo com o botao direito, Executar como administrador.' }
}
# So os processos deste programa: o python do ambiente desta pasta
function Processos { Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($Raiz + '\') -and $_.Name -like 'python*' } }
function Para {
    if (Tarefa-Atual) { Stop-ScheduledTask -TaskName $Tarefa -ErrorAction SilentlyContinue }
    Start-Sleep 2
    Processos | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
}
function Instala-Dependencias {
    if (-not (Test-Path $Py)) {
        $base = $null
        foreach ($c in @(@('py','-3'), @('python'))) {
            if (Get-Command $c[0] -ErrorAction SilentlyContinue) {
                $resto = @($c | Select-Object -Skip 1)
                & $c[0] @resto -c 'import sys; sys.exit(sys.version_info < (3, 9))' 2>$null
                if ($LASTEXITCODE -eq 0) { $base = $c; break }
            }
        }
        if (-not $base) { throw 'Nao achei o Python 3.9 ou mais novo. Instale pelo python.org e marque "Add to PATH".' }
        $resto = @($base | Select-Object -Skip 1)
        & $base[0] @resto -m venv (Join-Path $Raiz '.venv')
        if ($LASTEXITCODE -ne 0) { throw 'Nao consegui criar o ambiente do Python.' }
    }
    $req = Join-Path $Raiz 'programa\requirements.txt'
    if (Test-Path $req) {
        & $Py -m pip install --disable-pip-version-check -r $req
        if ($LASTEXITCODE -ne 0) { throw 'A instalacao das bibliotecas falhou. Veja o erro acima (internet, proxy ou versao).' }
    }
}
function Diagnostico {
    $ok = $true
    if (Test-Path $Py) { Bom ('Python: ' + (& $Py --version)) } else { Ruim 'Nao foi instalado. Use 1-instalar.'; return $false }
    if (Test-Path (Join-Path $Raiz 'programa\requirements.txt')) {
        & $Py -m pip check --disable-pip-version-check | Out-Null
        if ($LASTEXITCODE -eq 0) { Bom 'Bibliotecas completas' } else { Ruim 'Faltam bibliotecas. Use 1-instalar.'; $ok = $false }
    }
    $conf = Join-Path $Raiz $Pacote.config
    if (Test-Path $conf) {
        foreach ($j in Get-ChildItem $conf -Filter *.json) {
            try { Get-Content $j.FullName -Raw -Encoding UTF8 | ConvertFrom-Json | Out-Null; Bom "Configuracao: $($j.Name)" } catch { Ruim "$($j.Name) tem erro de escrita (virgula ou aspas)"; $ok = $false }
        }
    }
    $livre = [math]::Round((Get-PSDrive (Split-Path -Qualifier $Raiz).TrimEnd(':')).Free / 1GB, 1)
    if ($livre -gt 2) { Bom "Disco: $livre GB livres" } else { Ruim "Disco quase cheio: $livre GB"; $ok = $false }
    $t = Tarefa-Atual
    if ($t) { Bom "Liga com o Windows: $($t.State)" } else { Ruim 'Nao liga com o Windows. Use 3-ligar-com-o-windows.'; $ok = $false }
    $n = @(Processos | Where-Object { $_.CommandLine -like '*roda.py*' -and $_.ExecutablePath -eq $Py }).Count
    if ($n -ge 1) { Bom 'Programa aberto' } else { Ruim 'Programa fechado'; $ok = $false }
    $log = Join-Path $Raiz 'logs\programa.log'
    if (Test-Path $log) { Write-Host "`n  Ultimas linhas do log:"; Get-Content $log -Tail 8 -Encoding UTF8 | ForEach-Object { Write-Host "    $_" } }
    return $ok
}
try {
    switch ($Acao) {
        'instalar' { Instala-Dependencias; Write-Host "`nInstalado. Agora preencha a pasta '$($Pacote.config)' e use 2-testar." -ForegroundColor Green }
        'testar' {
            if (-not (Test-Path $Py)) { throw 'Use 1-instalar primeiro.' }
            $env:PASTA_CONFIG = Join-Path $Raiz $Pacote.config
            if ($Pacote.teste) { & $Py (Join-Path $Raiz "programa\$($Pacote.teste)"); if ($LASTEXITCODE -ne 0) { throw 'O teste falhou. Veja o erro acima.' }; Write-Host "`nTeste passou." -ForegroundColor Green }
            else { Write-Host 'Abrindo o programa. Feche com Ctrl+C quando vir que funcionou.'; & $Py (Join-Path $Raiz "programa\$($Pacote.principal)") }
        }
        'ligar' {
            Exige-Admin
            if (-not (Test-Path $Py)) { throw 'Use 1-instalar primeiro.' }
            # instalado so para um usuario, o Windows nao deixa a tarefa abrir o Python
            if ((& $Py -c 'import sys; print(sys.base_prefix)') -like "$env:SystemDrive\Users\*") { throw 'O Python foi instalado so para um usuario. Reinstale marcando "Install for all users", apague a pasta .venv e repita o 1-instalar.' }
            if ($Raiz -like "$env:SystemDrive\Users\*") { throw "Mova esta pasta para fora de Usuarios, por exemplo C:\$(Split-Path -Leaf $Raiz), e repita o 1-instalar." }
            Para
            $a = New-ScheduledTaskAction -Execute $Py -Argument ('"{0}"' -f (Join-Path $PSScriptRoot 'roda.py')) -WorkingDirectory $Raiz
            $s = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
            $u = New-ScheduledTaskPrincipal -UserId 'NT AUTHORITY\LOCAL SERVICE' -LogonType ServiceAccount
            New-Item -ItemType Directory -Force (Join-Path $Raiz 'logs') | Out-Null
            # conta com poucos poderes: le a pasta e so escreve em logs e na configuracao
            icacls $Raiz /grant '*S-1-5-19:(OI)(CI)RX' /Q | Out-Null
            foreach ($p in 'logs', $Pacote.config) { $c = Join-Path $Raiz $p; if (Test-Path $c) { icacls $c /grant '*S-1-5-19:(OI)(CI)M' /Q | Out-Null } }
            Register-ScheduledTask -TaskName $Tarefa -Action $a -Trigger (New-ScheduledTaskTrigger -AtStartup) -Settings $s -Principal $u -Force | Out-Null
            Start-ScheduledTask -TaskName $Tarefa; Start-Sleep 6
            if (Diagnostico) { Write-Host "`nFUNCIONANDO e ligando junto com o Windows." -ForegroundColor Green } else { throw 'Foi ligado, mas algo nao esta certo. Veja acima.' }
        }
        'desligar' { Exige-Admin; Para; if (Tarefa-Atual) { Unregister-ScheduledTask -TaskName $Tarefa -Confirm:$false }; Write-Host 'Desligado. Os arquivos continuam na pasta.' }
        'diagnostico' { Exige-Admin; if (Diagnostico) { Write-Host "`nFUNCIONANDO" -ForegroundColor Green } else { Write-Host "`nTEM PROBLEMA: veja a linha PAROU." -ForegroundColor Red; exit 1 } }
        'atualizar' {
            Exige-Admin
            $zip = @(Get-ChildItem $Raiz -Filter *.zip | Sort-Object LastWriteTime -Descending)[0]
            if (-not $zip) { throw 'Ponha o zip da versao nova nesta pasta e tente de novo.' }
            $tmp = Join-Path $Raiz 'atualizacao-temp'; if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
            Expand-Archive $zip.FullName $tmp
            $novo = @(Get-ChildItem $tmp -Directory)[0].FullName
            $pj = Join-Path $novo 'ferramentas\pacote.json'
            if (-not (Test-Path $pj) -or (Get-Content $pj -Raw -Encoding UTF8 | ConvertFrom-Json).nome -ne $Pacote.nome) { Remove-Item $tmp -Recurse -Force; throw 'Esse zip nao e deste programa.' }
            $ligado = [bool](Tarefa-Atual); Para
            $bk = Join-Path $Raiz ('backup-' + (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss')); New-Item -ItemType Directory $bk | Out-Null
            Copy-Item (Join-Path $Raiz 'programa') $bk -Recurse
            if (Test-Path (Join-Path $Raiz $Pacote.config)) { Copy-Item (Join-Path $Raiz $Pacote.config) $bk -Recurse }
            try {
                Remove-Item (Join-Path $Raiz 'programa') -Recurse -Force
                Copy-Item (Join-Path $novo 'programa') $Raiz -Recurse
                Instala-Dependencias
                if ($ligado) { Start-ScheduledTask -TaskName $Tarefa; Start-Sleep 8; if (-not (Diagnostico)) { throw 'A versao nova nao abriu direito.' } }
                Remove-Item $tmp -Recurse -Force
                Write-Host "`nAtualizado. A configuracao foi mantida. Copia anterior: $bk" -ForegroundColor Green
            } catch {
                Write-Host "`n$($_.Exception.Message) Voltando a versao anterior..." -ForegroundColor Yellow
                Para
                if (Test-Path (Join-Path $Raiz 'programa')) { Remove-Item (Join-Path $Raiz 'programa') -Recurse -Force }
                Copy-Item (Join-Path $bk 'programa') $Raiz -Recurse; Instala-Dependencias
                if ($ligado) { Start-ScheduledTask -TaskName $Tarefa }
                throw 'A atualizacao falhou e a versao anterior voltou.'
            }
        }
    }
} catch { Write-Host "`n$($_.Exception.Message)" -ForegroundColor Red; exit 1 }

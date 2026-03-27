$wmi = Get-WmiObject -Namespace "root\Microsoft\SqlServer\ComputerManagement17" -Class ServerNetworkProtocol | Where-Object {$_.ProtocolName -eq "Tcp" -and $_.InstanceName -eq "SQLEXPRESS"}
if ($wmi) { $wmi.SetEnable() }
$tcpProps = Get-WmiObject -Namespace "root\Microsoft\SqlServer\ComputerManagement17" -Class ServerNetworkProtocolProperty | Where-Object {$_.ProtocolName -eq "Tcp" -and $_.InstanceName -eq "SQLEXPRESS" -and $_.PropertyName -eq "TcpPort" -and $_.IPAddressName -eq "IPAll"}
if ($tcpProps) { $tcpProps.SetStringValue("1433") }
$dynProps = Get-WmiObject -Namespace "root\Microsoft\SqlServer\ComputerManagement17" -Class ServerNetworkProtocolProperty | Where-Object {$_.ProtocolName -eq "Tcp" -and $_.InstanceName -eq "SQLEXPRESS" -and $_.PropertyName -eq "TcpDynamicPorts" -and $_.IPAddressName -eq "IPAll"}
if ($dynProps) { $dynProps.SetStringValue("") }
Restart-Service -Name "MSSQL`$SQLEXPRESS" -Force


file { 'C:/InventoryApp':
  ensure => directory,
}

file { 'C:/InventoryApp/index.html':
  ensure  => file,
  source  => 'puppet:///modules/appserver_921/index.html',
  require => File['C:/InventoryApp'],
}

file { 'C:/InventoryApp/Style.css':
  ensure  => file,
  source  => 'puppet:///modules/appserver_921/Style.css',
  require => File['C:/InventoryApp'],
}

file { 'C:/InventoryApp/script.js':
  ensure  => file,
  source  => 'puppet:///modules/appserver_921/script.js',
  require => File['C:/InventoryApp'],
}

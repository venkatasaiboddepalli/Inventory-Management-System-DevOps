\# Inventory Management System – A DevOps-Oriented Project Using Puppet and Nagios



\## Project Overview



This project demonstrates the deployment and monitoring of an Inventory Management System using DevOps tools such as Puppet and Nagios.



The application is developed using HTML, CSS, and JavaScript. Puppet is used to automate application file deployment from an Ubuntu-based Puppet Server to a Windows machine. Nagios Core monitors the availability of the deployed application through HTTP checks.



\## Objectives



\- Develop a web-based Inventory Management System.

\- Automate application deployment using Puppet.

\- Configure communication between Ubuntu and Windows machines.

\- Monitor application availability using Nagios Core.

\- Verify application status through HTTP monitoring.



\## Technologies Used



| Technology | Purpose |

|---|---|

| HTML | Application structure |

| CSS | Application styling |

| JavaScript | Application functionality |

| Puppet | Configuration management and deployment |

| Nagios Core | Application monitoring |

| Ubuntu | Puppet Server and Nagios environment |

| Windows | Puppet Agent and application hosting |

| Python HTTP Server | Serves the deployed application |

| Git and GitHub | Version control and project hosting |



\## Project Architecture



The project uses two virtual machines/systems:



1\. \*\*Ubuntu Machine\*\*

&#x20;  - Runs Puppet Server.

&#x20;  - Runs Nagios Core.

&#x20;  - Manages deployment configuration.

&#x20;  - Monitors the Windows application through HTTP checks.



2\. \*\*Windows Machine\*\*

&#x20;  - Runs the Puppet Agent.

&#x20;  - Receives application files through Puppet.

&#x20;  - Hosts the Inventory Management System using Python's HTTP server on port 8000.



\## Project Structure



```text

Inventory-Management-System-DevOps/

│

├── index.html

├── Style.css

├── script.js

│

├── Puppet/

│   └── appserver\_921/

│       ├── manifests/

│       │   └── init.pp

│       └── files/

│           ├── index.html

│           ├── Style.css

│           └── script.js

│

├── Nagios/

│   └── venkatasai.cfg

│

└── README.md

```



\## Implementation



\### 1. Inventory Management Application



The application was developed using HTML, CSS, and JavaScript. It provides inventory management functionality through a web-based interface.



\### 2. Puppet Configuration Management



Puppet Server was configured on Ubuntu, and Puppet Agent was configured on Windows.



A Puppet module named `appserver\_921` was created to manage the application files.



The manifest performs the following tasks:

\- Creates the `C:\\InventoryApp` directory.

\- Deploys `index.html`.

\- Deploys `Style.css`.

\- Deploys `script.js`.



The deployment was executed and verified using the Puppet Agent.



\### 3. Application Hosting



The deployed application was hosted on the Windows machine using Python's built-in HTTP server on port 8000.



\### 4. Nagios Monitoring



Nagios Core was installed and configured on Ubuntu.



A host named `InventoryApp` and a service named `HTTP Inventory Management System` were configured to monitor the Windows application.



The HTTP check was performed on port 8000.



\## Results



The project successfully demonstrated:



\- Successful Puppet Server and Agent communication.

\- Automated deployment of application files to Windows.

\- Successful execution of the Inventory Management System.

\- HTTP connectivity between Ubuntu and Windows.

\- Nagios monitoring of the application.

\- Host status displayed as \*\*UP\*\* and HTTP service status displayed as \*\*OK\*\*.



\## Learning Outcomes



\- Understanding configuration management using Puppet.

\- Automating application deployment.

\- Working with Ubuntu and Windows environments.

\- Configuring Nagios Core for service monitoring.

\- Understanding HTTP-based application monitoring.

\- Using Git and GitHub for version control.



\## Author



\*\*Boddepalli Kodanda Rama Venkata Sai\*\*



B.Tech – Computer Science and Engineering  

Lovely Professional University



\## Course



INT333 – DevOps




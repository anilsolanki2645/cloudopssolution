import type { Chapter } from '../../types/curriculum';

export const azurePart1Chapters: Chapter[] = [
  {
    id: 'az-ch1-foundations',
    track: 'azure',
    numberLabel: 'Lesson 1',
    title: 'Azure Foundations & Microsoft Entra ID',
    tagline: 'Design resilient Azure resource hierarchies, govern access with Microsoft Entra ID and Managed Identities, and automate safely with Azure CLI.',
    summary:
      'Lay the foundation for the ByteBite food-delivery platform on Azure using Management Groups, Paired Regions, and Availability Zones. Replace brittle service principal secrets with Managed Identities and enforce consistent tagging and naming standards through Azure CLI and Cloud Shell.',
    topics: [
      {
        id: 'az-hierarchy-regions',
        title: 'Azure Hierarchy, Regions, Paired Regions & Availability Zones',
        subtitle: 'Organize ByteBite subscriptions and survive data-center or regional outages gracefully',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite expanded its Azure footprint from a single pilot team to separate Data Engineering, Checkout, and Finance squads, resources piled into one messy Subscription. A developer deleted a test database and accidentally wiped a staging order feed. Clean hierarchy and multi-AZ design stop human mistakes and hardware failures before they hit diners.',
        sections: [
          {
            heading: 'The Four-Level Azure Resource Hierarchy',
            body: [
              'Azure organizes every asset across four nested scopes: Management Groups sit at the top for enterprise-wide policies, followed by Subscriptions (billing and quota boundaries), Resource Groups (logical lifecycle containers for related assets), and individual Resources such as bytebitedatalake or an Azure SQL server.',
              'RBAC roles, Azure Policy definitions, and resource locks cascade downward from parent to child scopes. ByteBite groups Production and Non-Production Subscriptions under distinct Management Groups so guardrails like mandatory encryption and approved regions apply automatically without manual micromanagement.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Company, Department, Project Folder, and Files',
              text: 'Think of Management Groups as corporate divisions, Subscriptions as department budgets, Resource Groups as project folders you can delete together, and Resources as the actual databases, storage accounts, and pipelines inside.',
            },
            tablePreview: {
              title: 'ByteBite Azure Scope & Governance Mapping',
              columns: ['Scope Level', 'ByteBite Example', 'Primary Purpose', 'Inheritance'],
              rows: [
                ['Management Group', 'mg-bytebite-prod', 'Enterprise policy & compliance', 'Flows to Subscriptions below'],
                ['Subscription', 'sub-bytebite-data-prod', 'Billing, quotas & RBAC boundary', 'Flows to Resource Groups'],
                ['Resource Group', 'rg-bytebite-lakehouse-eastus', 'Lifecycle & deployment unit', 'Flows to Resources inside'],
                ['Resource', 'bytebitedatalake (ADLS Gen2)', 'Actual compute, storage, or DB', 'Leaf node (no children)'],
              ],
              caption: 'Every Azure resource must belong to exactly one Resource Group, and deleting a Resource Group removes everything inside it.',
            },
          },
          {
            heading: 'Regions, Paired Regions & Availability Zones',
            body: [
              'An Azure Region is a geographic area containing one or more data centers connected over a low-latency regional network. Inside AZ-enabled regions such as East US 2 or West Europe, at least three Availability Zones provide physically separate power, cooling, and networking so your orders API and storage survive a facility outage.',
              'Most Azure regions also have a Paired Region in the same geography (for example, East US is paired with West US). Azure staggers platform updates across pairs, prioritizes recovery of one region during broad outages, and powers Geo-Redundant Storage (GRS) replication between bytebitedatalake and its secondary pair.',
            ],
            codeBlocks: [
              {
                title: 'Inspect Azure regions and verify Availability Zone support',
                language: 'bash',
                code: `az account list-locations \\
  --query "[?name=='eastus2' || name=='westus2' || name=='westeurope'].{Name:name, Display:displayName, Geography:metadata.geographyGroup}" \\
  --output table

az group create \\
  --name rg-bytebite-lakehouse-eastus2 \\
  --location eastus2 \\
  --tags env=prod team=data-engineering app=bytebite`,
                explanation: 'Confirms target region metadata before creating the primary ByteBite lakehouse Resource Group in East US 2 with standard tags.',
                runnable: false,
                expectedOutput: `Name        Display      Geography
----------  -----------  ---------
eastus2     East US 2    US
westus2     West US 2    US
westeurope  West Europe  Europe

{
  "id": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-bytebite-lakehouse-eastus2",
  "location": "eastus2",
  "name": "rg-bytebite-lakehouse-eastus2",
  "properties": { "provisioningState": "Succeeded" }
}`,
              },
            ],
          },
          {
            heading: 'Designing for Low Latency and Zero Regional Surprise',
            body: [
              'Keep your Resource Groups and data-intensive services—ADLS Gen2, Azure Data Factory, Databricks, and Azure SQL—in the same Region to avoid inter-region egress charges and query latency. A Resource Group itself stores metadata in its chosen region, though resources inside it can technically live in other regions.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Locks Prevent Accidental Resource Group Deletion',
              text: 'Because deleting a Resource Group destroys every resource inside it—including raw order history—always apply a CanNotDelete management lock on production Resource Groups holding bytebitedatalake or customer databases.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite wants to ensure no engineer can accidentally delete the production Resource Group containing bytebitedatalake while still allowing normal pipeline reads and writes. Which feature solves this directly?',
          options: [
            'Place the Resource Group in a separate Management Group with no tags',
            'Apply a CanNotDelete resource lock on the production Resource Group',
            'Move the storage account into a Paired Region',
            'Apply a ReadOnly lock on the production Resource Group',
          ],
          answer: 'Apply a CanNotDelete resource lock on the production Resource Group',
          explanation: 'A CanNotDelete lock allows authorized users to read and modify resources (including running pipelines) while blocking deletion until the lock is explicitly removed.',
        },
        toolbox: ['Management Groups', 'Subscriptions', 'Resource Groups', 'Paired Regions', 'Availability Zones', 'Resource Locks'],
      },
      {
        id: 'az-entra-rbac-mi',
        title: 'Microsoft Entra ID, Azure RBAC & Managed Identities',
        subtitle: 'Enforce least-privilege access and eliminate hardcoded service principal secrets',
        readTimeMinutes: 8,
        storyHook:
          'A ByteBite data engineer once committed a service principal client secret into a Git repo to let Azure Data Factory read the raw container. Within hours, automated scanners found it. Switching to Microsoft Entra ID Managed Identities removed the secret completely so Azure handles credential rotation behind the scenes.',
        sections: [
          {
            heading: 'Microsoft Entra ID & Azure RBAC Roles',
            body: [
              'Microsoft Entra ID (formerly Azure Active Directory) is Azure cloud identity provider—it authenticates users, groups, applications, and workloads using OAuth 2.0 and OpenID Connect tokens. Once authenticated, Azure Role-Based Access Control (RBAC) authorizes what that identity can do at a specific scope.',
              'Azure separates Control Plane permissions (creating or deleting resources like bytebitedatalake) from Data Plane permissions (reading blobs inside the raw, silver, or gold containers). Always assign built-in least-privilege roles to Entra security groups rather than individual user accounts.',
            ],
            tablePreview: {
              title: 'Common Built-In Azure RBAC Roles for ByteBite Data Teams',
              columns: ['Built-In Role', 'Plane', 'Allows', 'Use For'],
              rows: [
                ['Owner', 'Control', 'Full management + assign RBAC roles', 'Break-glass admin only'],
                ['Contributor', 'Control', 'Create/manage resources, no RBAC grant', 'DevOps deployment pipelines'],
                ['Reader', 'Control', 'View resource metadata only', 'Auditors and FinOps dashboards'],
                ['Storage Blob Data Reader', 'Data', 'Read blobs and directories', 'BI analysts reading gold container'],
                ['Storage Blob Data Contributor', 'Data', 'Read, write, delete blobs', 'ADF & Databricks writing silver/gold'],
              ],
              caption: 'Notice that Contributor alone cannot read data inside ADLS Gen2 over Entra ID—you must grant a Storage Blob Data role.',
            },
            callout: {
              type: 'brain-tip',
              title: 'Building Keycard vs. Safe Combination',
              text: 'Control Plane roles like Contributor let you move the safe around the office, whereas Data Plane roles like Storage Blob Data Reader actually open the safe to read ByteBite order Parquet files.',
            },
          },
          {
            heading: 'Managed Identities vs. Service Principal Secrets',
            body: [
              'When an automated workload like Azure Data Factory, Azure Functions, or Azure Databricks needs to read bytebitedatalake, you have two choices: create an App Registration (service principal) with a client secret or certificate you must rotate, or enable a Managed Identity.',
              'A System-Assigned Managed Identity shares the lifecycle of a single Azure resource and is deleted with it. A User-Assigned Managed Identity exists as a standalone resource you can attach to multiple pipelines or VMs. Neither requires storing secrets in code or Key Vault.',
            ],
            codeBlocks: [
              {
                title: 'Create a User-Assigned Managed Identity and grant ADLS Gen2 access',
                language: 'bash',
                code: `az identity create \\
  --name id-bytebite-etl-prod \\
  --resource-group rg-bytebite-lakehouse-eastus2

MI_PRINCIPAL_ID=$(az identity show \\
  --name id-bytebite-etl-prod \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --query principalId -o tsv)

STORAGE_ID=$(az storage account show \\
  --name bytebitedatalake \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --query id -o tsv)

az role assignment create \\
  --assignee-object-id "$MI_PRINCIPAL_ID" \\
  --assignee-principal-type ServicePrincipal \\
  --role "Storage Blob Data Contributor" \\
  --scope "$STORAGE_ID/blobServices/default/containers/silver"`,
                explanation: 'Creates a reusable Managed Identity and grants container-scoped write access strictly to the silver container.',
                runnable: false,
                expectedOutput: `{
  "principalId": "a1b2c3d4-1111-2222-3333-444455556666",
  "principalType": "ServicePrincipal",
  "roleDefinitionName": "Storage Blob Data Contributor",
  "scope": "/subscriptions/.../storageAccounts/bytebitedatalake/blobServices/default/containers/silver"
}`,
              },
            ],
          },
          {
            heading: 'Scope Narrowly and Audit Regularly',
            body: [
              'Assigning Storage Blob Data Contributor at the Subscription scope lets a single compromised menu-sync script read sensitive customer PII across every storage account. Scoping the role down to the specific container—or combining RBAC with POSIX ACLs inside ADLS Gen2—keeps blast radius minimal.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Commit Service Principal Secrets',
              text: 'If a third-party external tool forces you to use a service principal instead of a Managed Identity, prefer federated credentials or certificates stored in Azure Key Vault with short expiration windows and automated rotation alerts.',
            },
          },
        ],
        exercise: {
          prompt: 'A data engineer granted the Contributor role to a new BI analyst on the bytebitedatalake storage account, but the analyst still gets 403 AuthorizationPermissionMismatch when reading Parquet files in the gold container using Entra ID. Why?',
          options: [
            'Contributor only covers the Control Plane, not the Storage Blob Data Plane',
            'The analyst must be assigned Owner before reading any blobs',
            'Entra ID cannot authenticate reads to ADLS Gen2 containers',
            'The storage account must be moved to a different Management Group',
          ],
          answer: 'Contributor only covers the Control Plane, not the Storage Blob Data Plane',
          explanation: 'RBAC separates management actions from data access. To read blobs with Entra ID, grant Storage Blob Data Reader on the gold container.',
        },
        toolbox: ['Microsoft Entra ID', 'Azure RBAC', 'Control vs Data Plane', 'System-Assigned MI', 'User-Assigned MI'],
      },
      {
        id: 'az-cli-cloudshell',
        title: 'Azure CLI, Cloud Shell, Tagging & Naming Conventions',
        subtitle: 'Standardize repeatable ByteBite provisioning and cost tracking from the terminal',
        readTimeMinutes: 6,
        storyHook:
          'Halfway through Q4, ByteBite Finance asked how much the orders pipeline cost compared to the customer recommendations pipeline. Because resources had random names like testlake2 and zero tags, engineering spent three days untangling the invoice. Good naming and tagging fix FinOps on day one.',
        sections: [
          {
            heading: 'Azure CLI & Browser-Based Cloud Shell',
            body: [
              'Azure CLI (az) is the cross-platform command-line tool for creating, querying, and automating Azure resources using predictable verb-noun syntax like az storage container list. It supports JMESPath queries (--query) and output formats (table, tsv, json) so scripts stay crisp and readable.',
              'Azure Cloud Shell runs directly inside the Azure Portal with az, PowerShell, Terraform, jq, and Git preinstalled and pre-authenticated. It persists your scripts in an attached Azure Files share, making it ideal for quick triage without installing local SDKs.',
            ],
            codeBlocks: [
              {
                title: 'Select subscription context and inspect tagged resources',
                language: 'bash',
                code: `az account set --subscription "sub-bytebite-data-prod"

az resource list \\
  --tag app=bytebite \\
  --query "[].{Name:name, Type:type, RG:resourceGroup, Env:tags.env, Team:tags.team}" \\
  --output table`,
                explanation: 'Pins the active subscription so commands never hit the wrong environment, then lists all ByteBite resources with their tags.',
                runnable: false,
                expectedOutput: `Name                          Type                                    RG                             Env   Team
----------------------------  --------------------------------------  -----------------------------  ----  ----------------
bytebitedatalake              Microsoft.Storage/storageAccounts       rg-bytebite-lakehouse-eastus2  prod  data-engineering
adf-bytebite-ingest-prod      Microsoft.DataFactory/factories         rg-bytebite-lakehouse-eastus2  prod  data-engineering
evhns-bytebite-orders-prod    Microsoft.EventHub/namespaces           rg-bytebite-stream-eastus2     prod  platform-eng`,
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Check Your Active Subscription First',
              text: 'Treat az account show like checking your lane before merging. Engineers who keep both dev and prod subscriptions logged in should display the active subscription name in their shell prompt.',
            },
          },
          {
            heading: 'Cloud Adoption Framework Naming & Tagging Standards',
            body: [
              'Microsoft Cloud Adoption Framework recommends a predictable pattern: <resource-prefix>-<workload>-<environment>-<region>-<instance>. Storage accounts are the famous exception—they allow only 3 to 24 lowercase alphanumeric characters with no hyphens, which is why our lake is named bytebitedatalake.',
              'Tags are key-value metadata attached to resources for FinOps chargeback, ownership lookup, and automated start/stop schedules. Note that tags on a Resource Group do NOT inherit to child resources automatically—enforce inheritance using Azure Policy.',
            ],
            tablePreview: {
              title: 'ByteBite Standard Naming Prefixes & Mandatory Tags',
              columns: ['Resource Type', 'Prefix / Rule', 'ByteBite Example', 'Required Tags'],
              rows: [
                ['Resource Group', 'rg-<app>-<env>-<region>', 'rg-bytebite-prod-eastus2', 'env, owner, cost-center'],
                ['ADLS Gen2 Storage', 'lowercase, no hyphens (3-24)', 'bytebitedatalake', 'env, data-class, app'],
                ['Azure Data Factory', 'adf-<app>-<role>-<env>', 'adf-bytebite-ingest-prod', 'env, team, cost-center'],
                ['Event Hubs Namespace', 'evhns-<app>-<domain>-<env>', 'evhns-bytebite-orders-prod', 'env, sla-tier, app'],
                ['Key Vault', 'kv-<app>-<env>-<region>', 'kv-bytebite-prod-eus2', 'env, owner, data-class'],
              ],
              caption: 'Consistent naming lets engineers identify environment and ownership at a glance inside logs and alerts.',
            },
          },
          {
            heading: 'Idempotent Scripts for Safer Ops',
            body: [
              'Many az create commands are idempotent—re-running them with identical parameters confirms the desired state without duplicating assets. Pair idempotent CLI commands with --output none or explicit JMESPath checks when embedding them in CI/CD pipelines.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Resource Group Tags Do Not Cascade Automatically',
              text: 'Unlike RBAC roles, tags placed on a Resource Group are NOT inherited by storage accounts or databases created inside it. Enable the built-in Azure Policy "Inherit a tag from the resource group" so Cost Management reports stay complete.',
            },
          },
        ],
        exercise: {
          prompt: 'Which storage account name is valid for a new ByteBite Azure Data Lake Gen2 account?',
          options: [
            'bytebite-data-lake-prod',
            'ByteBiteDataLake01',
            'bytebitedatalakeprod01',
            'bb',
          ],
          answer: 'bytebitedatalakeprod01',
          explanation: 'Azure Storage account names must be globally unique, 3 to 24 characters long, and contain only lowercase letters and numbers—no hyphens or uppercase letters.',
        },
        toolbox: ['Azure CLI (az)', 'Cloud Shell', 'JMESPath --query', 'CAF Naming Conventions', 'Cost Tags', 'Azure Policy'],
      },
    ],
  },
  {
    id: 'az-ch2-storage',
    track: 'azure',
    numberLabel: 'Lesson 2',
    title: 'Azure Storage & ADLS Gen2',
    tagline: 'Architect bytebitedatalake with Hierarchical Namespace, optimize tiering and redundancy, and lock down data access.',
    summary:
      'Discover why Azure Data Lake Storage Gen2 unlocks true big-data performance over flat Blob Storage. Configure Hot, Cool, Cold, and Archive lifecycle policies across LRS/ZRS/GRS redundancy options, and protect raw/silver/gold containers with RBAC, SAS tokens, Private Endpoints, and Soft Delete.',
    topics: [
      {
        id: 'az-blob-adls-gen2',
        title: 'Blob Storage vs. ADLS Gen2 Hierarchical Namespace',
        subtitle: 'Unlock atomic folder renames and POSIX ACLs for Spark and Databricks pipelines',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite ran a nightly orders overwrite job on flat Blob Storage, renaming a staging folder with 40,000 Parquet files took 22 minutes because Blob Storage had to copy and delete every file one by one. Flipping on Hierarchical Namespace in ADLS Gen2 cut that rename to 40 milliseconds.',
        sections: [
          {
            heading: 'Flat Namespace vs. True Directory Hierarchy',
            body: [
              'Standard Azure Blob Storage uses a flat namespace where slashes inside blob names like raw/orders/dt=2026-12-01/part-0.parquet are merely characters in a string—there is no real directory object. Listing a prefix or renaming a folder requires scanning and copying every individual blob.',
              'Azure Data Lake Storage Gen2 (ADLS Gen2) is built directly on top of Blob Storage with the Hierarchical Namespace (HNS) feature enabled at account creation. It introduces genuine directories so directory renames, deletes, and permission checks run as single atomic metadata operations.',
            ],
            tablePreview: {
              title: 'Blob Storage (Flat) vs. ADLS Gen2 (HNS Enabled)',
              columns: ['Capability', 'Standard Blob Storage', 'ADLS Gen2 (HNS = true)'],
              rows: [
                ['Folder rename', 'O(n) copy + delete per blob', 'O(1) atomic metadata rename'],
                ['Directory delete', 'Slow recursive blob deletes', 'Atomic single operation'],
                ['Fine-grained ACLs', 'Container-level RBAC / SAS only', 'Directory & file POSIX ACLs + RBAC'],
                ['Hadoop / Spark driver', 'wasbs:// (legacy)', 'abfss:// (recommended fast driver)'],
                ['Cost model', 'Standard Blob pricing', 'Same storage + small metadata fee'],
              ],
              caption: 'Always enable Hierarchical Namespace when creating a storage account meant for analytics, ADF, Synapse, or Databricks.',
            },
            callout: {
              type: 'brain-tip',
              title: 'Sticky Notes vs. Filing Cabinets',
              text: 'Flat Blob Storage is a wall of sticky notes labeled "2026/orders/file1". Renaming the year means rewriting every note. ADLS Gen2 puts notes inside physical folders—relabeling one folder moves everything instantly.',
            },
          },
          {
            heading: 'Creating bytebitedatalake and Medallion Containers',
            body: [
              'To enable ADLS Gen2, pass --hns true with --kind StorageV2 when creating the storage account. Inside bytebitedatalake, ByteBite creates three medallion containers: raw (immutable JSON/CSV drops), silver (cleansed Delta/Parquet orders and customers), and gold (business-ready revenue marts).',
            ],
            codeBlocks: [
              {
                title: 'Provision ADLS Gen2 bytebitedatalake with raw, silver, and gold containers',
                language: 'bash',
                code: `az storage account create \\
  --name bytebitedatalake \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --location eastus2 \\
  --sku Standard_ZRS \\
  --kind StorageV2 \\
  --hns true \\
  --min-tls-version TLS1_2 \\
  --allow-blob-public-access false

for c in raw silver gold; do
  az storage fs create \\
    --name "$c" \\
    --account-name bytebitedatalake \\
    --auth-mode login
done

az storage fs directory create \\
  --file-system raw \\
  --name orders/year=2026/month=12 \\
  --account-name bytebitedatalake \\
  --auth-mode login`,
                explanation: 'Creates bytebitedatalake with HNS enabled, disables public blob access, and creates medallion containers using Entra ID auth.',
                runnable: false,
                expectedOutput: `{
  "name": "bytebitedatalake",
  "isHnsEnabled": true,
  "kind": "StorageV2",
  "sku": { "name": "Standard_ZRS" }
}
Created filesystem: raw
Created filesystem: silver
Created filesystem: gold
Created directory: orders/year=2026/month=12`,
              },
            ],
          },
          {
            heading: 'POSIX ACLs Alongside Azure RBAC',
            body: [
              'With HNS enabled, Azure evaluates access using RBAC first and then directory-level POSIX ACLs (rwx bits for user, group, and other). You can grant a marketing analyst execute-only (x) traversal permission on gold/ and read (r-x) exclusively on gold/menu_performance/ without creating dozens of extra containers.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Use abfss:// Not wasbs:// for Spark Workloads',
              text: 'In Azure Databricks and Synapse Spark, always reference ADLS Gen2 paths with abfss://raw@bytebitedatalake.dfs.core.windows.net/orders/ so Spark uses the DFS endpoint and gets atomic renames and full ACL enforcement.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite runs Spark batch jobs that overwrite partitioned folders in bytebitedatalake and wants atomic directory renames plus folder-level POSIX ACLs. Which setting must be enabled when creating the storage account?',
          options: [
            'Enable Hierarchical Namespace (--hns true) on a StorageV2 account',
            'Switch the account SKU to BlockBlobStorage without HNS',
            'Disable TLS 1.2 to speed up metadata lookups',
            'Use wasbs:// endpoints inside Spark SQL queries',
          ],
          answer: 'Enable Hierarchical Namespace (--hns true) on a StorageV2 account',
          explanation: 'Hierarchical Namespace transforms Blob Storage into ADLS Gen2, adding real directories, O(1) atomic renames, and POSIX ACLs.',
        },
        toolbox: ['ADLS Gen2', 'Hierarchical Namespace', 'abfss://', 'POSIX ACLs', 'Medallion Containers'],
      },
      {
        id: 'az-storage-tiers-lifecycle',
        title: 'Access Tiers, Lifecycle Management & Redundancy',
        subtitle: 'Cut ByteBite storage bills by 70%+ while matching durability to business SLAs',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite kept three years of raw delivery webhook JSON payloads sitting in the Hot tier even though nobody queried files older than 30 days. Adding one automated Lifecycle Management policy shifted cold history to Cool and Archive tiers and cut the monthly storage bill by 68% with zero code changes.',
        sections: [
          {
            heading: 'Hot, Cool, Cold & Archive Access Tiers',
            body: [
              'Azure Storage offers four access tiers that trade lower per-GB storage price for higher per-operation read fees and minimum retention durations. ByteBite stores active daily ingestion files in Hot, last quarter order logs in Cool, regulatory backups in Cold, and multi-year audit snapshots in Archive.',
              'Archive is offline storage: you cannot read an archived blob directly. You must first rehydrate it back to Hot or Cool, which takes up to 15 hours at Standard priority or under an hour at High priority.',
            ],
            tablePreview: {
              title: 'Azure Storage Access Tiers Comparison',
              columns: ['Tier', 'Availability', 'Min Retention', 'Read Latency', 'ByteBite Use Case'],
              rows: [
                ['Hot', 'Online', 'None', 'Milliseconds', 'Active raw/silver/gold pipelines'],
                ['Cool', 'Online', '30 days', 'Milliseconds', '30-90 day raw order history'],
                ['Cold', 'Online', '90 days', 'Milliseconds', '90-365 day compliance logs'],
                ['Archive', 'Offline', '180 days', 'Hours (rehydrate)', 'Multi-year immutable audit backups'],
              ],
              caption: 'Deleting or moving a blob before its minimum retention period triggers an early-deletion fee.',
            },
            callout: {
              type: 'brain-tip',
              title: 'Desk, Closet, Storage Unit, and Warehouse Vault',
              text: 'Hot files sit on your desk for instant access. Cool sits in the office closet, Cold goes to a nearby unit, and Archive is sealed in a warehouse vault—cheap to store, slow to pull back out.',
            },
          },
          {
            heading: 'Automating Tiering with Lifecycle Management',
            body: [
              'Lifecycle Management policies evaluate JSON rules once daily against blob creation or last-modification timestamps. You can automatically tier ByteBite raw JSON files from Hot to Cool after 30 days, to Cold after 90 days, to Archive after 365 days, and delete temporary staging files after 7 days.',
            ],
            codeBlocks: [
              {
                title: 'Apply a Lifecycle Management JSON rule to bytebitedatalake',
                language: 'bash',
                code: `cat <<EOF > lifecycle.json
{
  "rules": [
    {
      "enabled": true,
      "name": "bytebite-raw-tiering",
      "type": "Lifecycle",
      "definition": {
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterModificationGreaterThan": 30 },
            "tierToCold": { "daysAfterModificationGreaterThan": 90 },
            "tierToArchive": { "daysAfterModificationGreaterThan": 365 }
          }
        },
        "filters": {
          "blobTypes": ["blockBlob"],
          "prefixMatch": ["raw/orders/"]
        }
      }
    }
  ]
}
EOF

az storage account management-policy create \\
  --account-name bytebitedatalake \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --policy @lifecycle.json`,
                explanation: 'Automatically shifts aged raw order blobs down to lower-cost tiers without manual jobs or pipeline edits.',
                runnable: false,
                expectedOutput: `{
  "name": "default",
  "policy": {
    "rules": [
      { "enabled": true, "name": "bytebite-raw-tiering", "type": "Lifecycle" }
    ]
  }
}`,
              },
            ],
          },
          {
            heading: 'Choosing Redundancy: LRS, ZRS, GRS & RA-GRS',
            body: [
              'Locally Redundant Storage (LRS) stores 3 synchronous copies inside one data center (11 nines durability)—cheapest, ideal for recomputable dev/staging data. Zone-Redundant Storage (ZRS) spreads 3 copies across three Availability Zones (12 nines). Geo-Redundant Storage (GRS) asynchronously replicates to the Paired Region (16 nines), and RA-GRS adds read-only access to that secondary copy for disaster-recovery dashboards.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Early-Deletion Fees on Active Tables',
              text: 'Do not put active Delta Lake silver or gold tables with frequent OPTIMIZE or VACUUM rewrites into Cool, Cold, or Archive—early deletion penalties will cost more than leaving them in Hot.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite must protect its production gold order-revenue data against a single Availability Zone failure AND keep costs lower than cross-region geo-replication. Which redundancy option fits best?',
          options: [
            'LRS (Locally Redundant Storage)',
            'ZRS (Zone-Redundant Storage)',
            'GZRS (Geo-Zone-Redundant Storage)',
            'RA-GRS (Read-Access Geo-Redundant Storage)',
          ],
          answer: 'ZRS (Zone-Redundant Storage)',
          explanation: 'ZRS replicates data synchronously across three Availability Zones in the same region, surviving an AZ outage without paying for cross-region replication.',
        },
        toolbox: ['Hot/Cool/Cold/Archive', 'Lifecycle Management', 'Rehydration', 'LRS', 'ZRS', 'GRS / RA-GRS'],
      },
      {
        id: 'az-storage-security',
        title: 'Storage Security: RBAC, Shared Key, SAS, Private Endpoints & Protection',
        subtitle: 'Lock down bytebitedatalake against leaks, public exposure, and accidental deletes',
        readTimeMinutes: 7,
        storyHook:
          'When a restaurant partner needed to download weekly payout CSVs from bytebitedatalake, sharing the Storage Account Master Key would have exposed every ByteBite customer record. Issuing a time-boxed User Delegation SAS token backed by Entra ID gave the partner read-only access to one file for 24 hours.',
        sections: [
          {
            heading: 'Comparing Auth Methods: RBAC vs. SAS vs. Shared Key',
            body: [
              'Azure Storage supports three authentication models. Shared Key grants god-mode access to every container using two static account keys—disable it in production whenever possible. Shared Access Signatures (SAS) are signed query strings granting scoped, expiring access to a single blob or container.',
              'Microsoft Entra ID RBAC (with Managed Identities for pipelines) is the gold standard because it eliminates long-lived secrets, integrates with audit logs, and supports Azure Policy enforcement. When external partners need temporary URLs, generate a User Delegation SAS signed by Entra ID credentials instead of the account key.',
            ],
            tablePreview: {
              title: 'Azure Storage Authentication Options',
              columns: ['Method', 'Secret Risk', 'Granularity', 'Recommended Use'],
              rows: [
                ['Entra ID RBAC / MI', 'None (short tokens)', 'Container / Account', 'All ADF, Databricks, Synapse & users'],
                ['User Delegation SAS', 'Low (Entra-signed, expires)', 'Single blob / prefix', 'External partner CSV downloads'],
                ['Service / Account SAS', 'Medium (uses account key)', 'Blob to Account', 'Legacy apps lacking Entra support'],
                ['Shared Key', 'Critical (full admin)', 'Entire storage account', 'Disable in prod (--allow-shared-key-access false)'],
              ],
              caption: 'Always prefer Entra ID RBAC first, User Delegation SAS second, and disable Shared Key on sensitive lakes.',
            },
            callout: {
              type: 'brain-tip',
              title: 'Keycard vs. Temporary Visitor Pass vs. Master Key',
              text: 'Entra ID RBAC is a personal badge you can revoke anytime. A User Delegation SAS is a 24-hour visitor pass stamped for one room. The Shared Key is a master skeleton key—never hand it out.',
            },
          },
          {
            heading: 'Enabling Soft Delete, Versioning & Private Access',
            body: [
              'Network security keeps bytebitedatalake off the public internet using a Private Endpoint inside your ByteBite VNet. Data protection features guard against accidental overwrites and deletions: Blob Soft Delete retains deleted files for a recovery window (for example, 14 days), while Container Soft Delete protects whole containers.',
            ],
            codeBlocks: [
              {
                title: 'Disable Shared Key and enable Soft Delete on bytebitedatalake',
                language: 'bash',
                code: `az storage account update \\
  --name bytebitedatalake \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --allow-shared-key-access false \\
  --public-network-access Disabled

az storage blob service-properties delete-policy update \\
  --account-name bytebitedatalake \\
  --enable true \\
  --days-retained 14 \\
  --auth-mode login`,
                explanation: 'Hardens bytebitedatalake by blocking Shared Key auth and public internet traffic while keeping deleted blobs recoverable for 14 days.',
                runnable: false,
                expectedOutput: `{
  "allowSharedKeyAccess": false,
  "publicNetworkAccess": "Disabled"
}
{
  "deleteRetentionPolicy": {
    "enabled": true,
    "days": 14
  }
}`,
              },
            ],
          },
          {
            heading: 'Defense in Depth with Diagnostic Logs',
            body: [
              'Pair network isolation and RBAC with Azure Monitor Diagnostic Settings on the storage account to ship read/write/delete audit logs to Log Analytics. If an unexpected identity downloads thousands of customer records from silver/customers/, alerts fire within minutes.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Versioning Note for ADLS Gen2',
              text: 'ADLS Gen2 Hierarchical Namespace supports blob/container Soft Delete and point-in-time backup, while traditional Blob Versioning has historically had feature limitations on HNS accounts—always verify current region support before relying on versioning for Delta Lake recovery (use Delta Time Travel instead).',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite needs to let an external courier agency download one specific payout CSV file for 12 hours without creating an Entra ID guest account or exposing the storage account master key. Which option is safest?',
          options: [
            'Share Storage Account Key 1 over encrypted email',
            'Generate a User Delegation SAS scoped to that single blob for 12 hours',
            'Enable anonymous public read access on the gold container',
            'Grant the agency Contributor role on the Resource Group',
          ],
          answer: 'Generate a User Delegation SAS scoped to that single blob for 12 hours',
          explanation: 'A User Delegation SAS is signed by Entra ID credentials (not the master key), expires automatically after 12 hours, and limits access strictly to the target blob.',
        },
        toolbox: ['Entra ID RBAC', 'User Delegation SAS', 'Shared Key', 'Private Endpoints', 'Soft Delete', 'Diagnostic Logs'],
      },
    ],
  },
  {
    id: 'az-ch3-networking-compute',
    track: 'azure',
    numberLabel: 'Lesson 3',
    title: 'Networking & Compute',
    tagline: 'Isolate ByteBite workloads inside VNets, scale virtual machines reliably, and run event-driven serverless Azure Functions.',
    summary:
      'Build private Azure networks using VNets, subnets, NSGs, VNet Peering, and Private Link so data never traverses the public internet. Compare VMs, Scale Sets, Load Balancers, and Application Gateway, and automate lightweight ingestion triggers with Azure Functions.',
    topics: [
      {
        id: 'az-vnet-nsg-privatelink',
        title: 'VNets, Subnets, NSGs, Peering & Private Link',
        subtitle: 'Keep ByteBite database and lakehouse traffic strictly on the Microsoft backbone',
        readTimeMinutes: 7,
        storyHook:
          'When a ByteBite compliance audit flagged public IP endpoints on the staging Azure SQL server and bytebitedatalake, the networking team isolated them behind Azure Private Endpoints inside a peered VNet. Every query now stays inside private fiber with zero public internet exposure.',
        sections: [
          {
            heading: 'Virtual Networks, Subnets & NSGs',
            body: [
              'An Azure Virtual Network (VNet) is a private, non-overlapping IP address space (for example, 10.10.0.0/16) segmented into subnets for different tiers: web/API, Databricks compute, private endpoints, and management. Note that Azure reserves 5 IP addresses in every subnet (first four and last one).',
              'Network Security Groups (NSGs) act as stateful L4 firewalls attached to subnets or NICs. Rules evaluate inbound and outbound traffic by priority (100 to 4096, lowest number wins) using 5-tuple matching: source IP, source port, destination IP, destination port, and protocol.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Neighborhood Streets, Security Gates & Private Tunnels',
              text: 'A VNet is a gated campus, subnets are separate buildings inside it, NSGs are security guards checking badges at each door, and a Private Endpoint is a direct underground tunnel to bytebitedatalake.',
            },
            tablePreview: {
              title: 'ByteBite VNet Subnet Layout (10.10.0.0/16)',
              columns: ['Subnet', 'CIDR Block', 'Purpose', 'Key Controls'],
              rows: [
                ['snet-app-gateway', '10.10.0.0/24', 'Application Gateway (L7 WAF)', 'Public frontend + TLS termination'],
                ['snet-api-compute', '10.10.1.0/24', 'VMSS / Functions VNet integration', 'NSG allows 443 from App Gateway'],
                ['snet-databricks-pub', '10.10.2.0/24', 'Databricks host subnet (delegated)', 'VNet injection enabled'],
                ['snet-databricks-priv', '10.10.3.0/24', 'Databricks worker subnet (delegated)', 'No public IPs on nodes'],
                ['snet-private-endpoints', '10.10.10.0/24', 'Private Endpoints (ADLS, SQL, KV)', 'DNS via privatelink.* zones'],
              ],
              caption: 'Dedicated subnets prevent overlapping CIDR ranges and let you apply targeted NSGs per workload tier.',
            },
          },
          {
            heading: 'VNet Peering vs. Private Link / Private Endpoints',
            body: [
              'VNet Peering connects two VNets directly over the Microsoft backbone with low latency and no gateway—for instance, linking ByteBite Hub networking VNet to the Data Engineering Spoke VNet. Peering is non-transitive: if A peers with B and B peers with C, A cannot reach C automatically.',
              'Azure Private Endpoint drops a private IP from your subnet directly in front of a PaaS service like bytebitedatalake, Azure SQL, or Event Hubs. Paired with Azure Private DNS Zones (such as privatelink.dfs.core.windows.net), client apps resolve the service hostname to a private 10.10.10.x address.',
            ],
            codeBlocks: [
              {
                title: 'Create a VNet, private-endpoint subnet, and ADLS Gen2 Private Endpoint',
                language: 'bash',
                code: `az network vnet create \\
  --name vnet-bytebite-data-prod \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --address-prefix 10.10.0.0/16 \\
  --subnet-name snet-private-endpoints \\
  --subnet-prefix 10.10.10.0/24

STORAGE_ID=$(az storage account show \\
  --name bytebitedatalake \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --query id -o tsv)

az network private-endpoint create \\
  --name pe-bytebitedatalake-dfs \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --vnet-name vnet-bytebite-data-prod \\
  --subnet snet-private-endpoints \\
  --private-connection-resource-id "$STORAGE_ID" \\
  --group-id dfs \\
  --connection-name conn-bytebite-dfs`,
                explanation: 'Creates the private networking foundation and attaches a private DFS endpoint for ADLS Gen2 inside the ByteBite VNet.',
                runnable: false,
                expectedOutput: `{
  "name": "pe-bytebitedatalake-dfs",
  "provisioningState": "Succeeded",
  "customDnsConfigs": [
    { "fqdn": "bytebitedatalake.dfs.core.windows.net", "ipAddresses": ["10.10.10.4"] }
  ]
}`,
              },
            ],
          },
          {
            heading: 'Service Endpoints vs. Private Endpoints',
            body: [
              'Service Endpoints keep traffic on the Azure backbone but still target the PaaS service public IP. Private Endpoints assign an actual private IP inside your VNet, work seamlessly over ExpressRoute and VPN from on-prem, and defend against data exfiltration because the endpoint binds to one specific resource instance.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Private Endpoints Require Private DNS Resolution',
              text: 'If you create a Private Endpoint without linking the matching Private DNS Zone (like privatelink.dfs.core.windows.net), clients will still resolve the public IP and fail with 403 once public network access is disabled.',
            },
          },
        ],
        exercise: {
          prompt: 'Which Azure networking feature assigns a private IP from your ByteBite VNet directly to bytebitedatalake so traffic never uses a public IP address?',
          options: [
            'Network Security Group (NSG)',
            'Azure Private Endpoint (Private Link)',
            'VNet Service Endpoint',
            'Public Load Balancer',
          ],
          answer: 'Azure Private Endpoint (Private Link)',
          explanation: 'Private Endpoint projects a PaaS resource into your subnet with a private IP address and works with Private DNS zones so clients never hit public endpoints.',
        },
        toolbox: ['VNet & Subnets', 'NSGs', 'VNet Peering', 'Private Endpoint', 'Private Link', 'Private DNS Zones'],
      },
      {
        id: 'az-vms-vmss-lb',
        title: 'Azure VMs, Scale Sets, Managed Disks & Load Balancing',
        subtitle: 'Run custom self-hosted workloads reliably and distribute dinner-rush traffic',
        readTimeMinutes: 6,
        storyHook:
          'Even in a PaaS-first data platform, ByteBite still runs legacy self-hosted Integration Runtimes and custom Kafka connectors on Linux VMs. Wrapping them in a Virtual Machine Scale Set behind an Azure Load Balancer keeps ingestion running seamlessly when a single VM reboots for patching.',
        sections: [
          {
            heading: 'Azure VMs, Managed Disks & Scale Sets (VMSS)',
            body: [
              'Azure Virtual Machines give you full control over the OS, networking, and runtime—ideal for self-hosted database gateways, custom ETL binaries, or legacy lift-and-shift apps. Disk storage uses Azure Managed Disks across tiers: Standard HDD (backups), Standard SSD (dev/test), Premium SSD (production databases), and Ultra Disk (sub-millisecond high-IOPS OLTP).',
              'Virtual Machine Scale Sets (VMSS) deploy and autoscale groups of identical VMs across Availability Zones. If CPU utilization spikes during ByteBite Friday evening checkout rush, VMSS adds instances automatically and removes them after midnight to save cost.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Single Delivery Van vs. Elastic Fleet',
              text: 'A standalone VM is one van carrying orders. A VMSS is an automated fleet manager that dispatches extra identical vans when orders surge and parks them when streets go quiet.',
            },
            tablePreview: {
              title: 'Azure Load Balancer vs. Application Gateway',
              columns: ['Feature', 'Azure Load Balancer', 'Application Gateway'],
              rows: [
                ['OSI Layer', 'Layer 4 (TCP / UDP)', 'Layer 7 (HTTP / HTTPS)'],
                ['Routing Logic', 'IP + port hash (ultra-low latency)', 'URL paths, host headers, cookies'],
                ['TLS Termination', 'Pass-through only', 'Built-in SSL/TLS offload'],
                ['Security WAF', 'No (pair with NSGs)', 'Yes (OWASP Web Application Firewall)'],
                ['ByteBite Use Case', 'Internal Self-Hosted IR / DB proxy', 'Public checkout & menu REST APIs'],
              ],
              caption: 'Use Layer 4 Load Balancer for raw TCP speed and internal services; use Layer 7 Application Gateway for HTTP APIs requiring WAF and path routing.',
            },
          },
          {
            heading: 'Provisioning an Autoscale-Ready VM Scale Set',
            body: [
              'When deploying VMSS in production, specify --zones 1 2 3 to spread instances across Availability Zones and attach an existing Load Balancer backend pool so unhealthy nodes drop out of rotation automatically.',
            ],
            codeBlocks: [
              {
                title: 'Create a zone-redundant Ubuntu VM Scale Set behind a Standard Load Balancer',
                language: 'bash',
                code: `az vmss create \\
  --resource-group rg-bytebite-compute-eastus2 \\
  --name vmss-bytebite-worker-prod \\
  --image Ubuntu2204 \\
  --vm-sku Standard_D2s_v5 \\
  --instance-count 2 \\
  --zones 1 2 3 \\
  --upgrade-policy-mode Automatic \\
  --lb lb-bytebite-internal \\
  --admin-username azureuser \\
  --generate-ssh-keys`,
                explanation: 'Deploys two D2s_v5 workers distributed across three Availability Zones with SSH key authentication.',
                runnable: false,
                expectedOutput: `{
  "name": "vmss-bytebite-worker-prod",
  "sku": { "name": "Standard_D2s_v5", "capacity": 2 },
  "zones": ["1", "2", "3"],
  "provisioningState": "Succeeded"
}`,
              },
            ],
          },
          {
            heading: 'Right-Sizing & Spot VMs for Batch Compute',
            body: [
              'For stateless, fault-tolerant data processing jobs, Azure Spot VMs offer up to 90% discounts using spare capacity—just handle the 30-second eviction notice cleanly. Never run stateful databases or single-instance production APIs on Spot capacity.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Use Standard SKU Load Balancers',
              text: 'Azure Basic Load Balancer lacks Availability Zone redundancy, requires open NSG defaults differently, and is scheduled for retirement. Standard SKU Load Balancers are closed-by-default until you explicitly attach an NSG allow rule.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite needs to route HTTPS traffic from /api/orders to one backend pool and /api/menu to another while blocking SQL injection attempts with a Web Application Firewall. Which service should sit in front?',
          options: [
            'Azure Internal Load Balancer (Layer 4)',
            'Azure Application Gateway with WAF (Layer 7)',
            'Network Security Group (NSG)',
            'Azure Ultra Disk',
          ],
          answer: 'Azure Application Gateway with WAF (Layer 7)',
          explanation: 'Application Gateway operates at Layer 7 (HTTP/HTTPS), providing URL path-based routing, TLS termination, and an integrated Web Application Firewall.',
        },
        toolbox: ['Azure VMs', 'Managed Disks', 'VM Scale Sets (VMSS)', 'Load Balancer (L4)', 'Application Gateway (L7)', 'Spot VMs'],
      },
      {
        id: 'az-functions-serverless',
        title: 'Azure Functions: Plans, Triggers, Bindings & Cold Starts',
        subtitle: 'Run event-driven ByteBite micro-ETL logic without managing servers',
        readTimeMinutes: 7,
        storyHook:
          'Whenever a ByteBite restaurant uploads a new menu CSV into bytebitedatalake raw/menus/, the file needs schema validation and a Slack alert on bad rows within seconds. Spinning up a dedicated VM or Databricks cluster for 3-second tasks wastes money—an Azure Function handles it cleanly for pennies.',
        sections: [
          {
            heading: 'Triggers, Bindings & Serverless Anatomy',
            body: [
              'Azure Functions are event-driven compute units invoked by a single Trigger—such as an HTTP request, Timer cron schedule, Blob Storage upload, Event Grid event, or Event Hub message. Input and Output Bindings connect your code declaratively to Cosmos DB, Queue Storage, or ADLS Gen2 without boilerplate SDK setup.',
              'For Blob pipelines, Event Grid triggers are preferred over polling Blob triggers because Event Grid fires within sub-seconds and scales reliably even when millions of files sit inside the container.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Motion-Sensor Light vs. Always-On Floodlight',
              text: 'A VM runs like a floodlight all night. An Azure Function on Consumption Plan is a motion-sensor light—it stays off costing near zero until a menu CSV event flips it on for two seconds.',
            },
            tablePreview: {
              title: 'Azure Functions Hosting Plans Comparison',
              columns: ['Plan', 'Billing', 'Cold Start', 'VNet Integration', 'Max Timeout'],
              rows: [
                ['Consumption', 'Pay per execution + GB-s', 'Yes (1-3+ sec)', 'No', '10 min (5 default)'],
                ['Flex Consumption', 'Pay per execution / always-ready', 'Optional pre-warmed', 'Yes', 'Configurable'],
                ['Premium (EP1-EP3)', 'Always-on pre-warmed workers', 'Zero (pre-warmed)', 'Yes (Private Link)', 'Unlimited'],
                ['Dedicated (App Service)', 'Fixed VM plan cost', 'Zero (Always On)', 'Yes', 'Unlimited'],
              ],
              caption: 'Use Consumption for sporadic public tasks; choose Flex Consumption or Premium when Private Endpoints or zero cold starts matter.',
            },
          },
          {
            heading: 'Python v2 Event-Driven Validator Function',
            body: [
              'The Azure Functions Python v2 programming model uses clean decorators instead of separate function.json files. Below, ByteBite validates incoming restaurant menu payloads triggered via HTTP or Event Grid and returns structured validation stats.',
            ],
            codeBlocks: [
              {
                title: 'function_app.py: Validate ByteBite menu upload event',
                language: 'python',
                code: `import json
import logging
import azure.functions as func

app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)

@app.route(route="validate-menu")
def validate_menu(req: func.HttpRequest) -> func.HttpResponse:
    try:
        payload = req.get_json()
        items = payload.get("items", [])
        invalid = [i["id"] for i in items if i.get("price", 0) <= 0]

        result = {
            "restaurant_id": payload.get("restaurant_id"),
            "total_items": len(items),
            "invalid_price_ids": invalid,
            "status": "rejected" if invalid else "approved",
        }
        logging.info("Menu validation complete: %s", result["status"])
        return func.HttpResponse(
            json.dumps(result),
            status_code=400 if invalid else 200,
            mimetype="application/json",
        )
    except ValueError:
        return func.HttpResponse("Invalid JSON body", status_code=400)`,
                explanation: 'Uses the Python v2 decorator model to reject menu items with non-positive prices before downstream silver ingestion.',
                runnable: false,
                expectedOutput: `HTTP 200 OK
{
  "restaurant_id": "rest_402",
  "total_items": 18,
  "invalid_price_ids": [],
  "status": "approved"
}`,
              },
            ],
          },
          {
            heading: 'Taming Cold Starts & Private Network Needs',
            body: [
              'Because bytebitedatalake disables public network access in production, classic Consumption Plan cannot reach it over Private Endpoints. Moving to Flex Consumption or Premium Plan adds VNet integration and pre-warmed instances so dinner-rush webhooks never stall on cold starts.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Make Event Functions Idempotent',
              text: 'Azure triggers like Event Hubs and Event Grid guarantee at-least-once delivery. Always check or upsert by order_id / event_id so a retried invocation never creates duplicate rows in ByteBite tables.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite wants an Azure Function to read files from bytebitedatalake over a Private Endpoint with zero cold-start latency during dinner rush. Which hosting plan should it choose?',
          options: [
            'Classic Consumption Plan',
            'Azure Functions Premium Plan (or Flex Consumption with always-ready)',
            'Azure Cloud Shell',
            'Static Web Apps Free Tier',
          ],
          answer: 'Azure Functions Premium Plan (or Flex Consumption with always-ready)',
          explanation: 'Premium Plan provides VNet integration to reach Private Endpoints and pre-warmed workers that eliminate cold starts.',
        },
        toolbox: ['Azure Functions', 'Consumption vs Premium', 'Flex Consumption', 'Triggers & Bindings', 'Event Grid', 'Cold Starts'],
      },
    ],
  },
  {
    id: 'az-ch4-ingestion-streaming',
    track: 'azure',
    numberLabel: 'Lesson 4',
    title: 'Ingestion & Real-Time Streaming',
    tagline: 'Stream live order telemetry with Event Hubs and orchestrate batch ELT pipelines in Azure Data Factory.',
    summary:
      'Ingest thousands of ByteBite GPS pings and order events per second through Azure Event Hubs, compute tumbling-window metrics with Stream Analytics, and automate medallion batch pipelines across bytebitedatalake using Azure Data Factory Linked Services, Datasets, Copy Activity, Mapping Data Flows, and Triggers.',
    topics: [
      {
        id: 'az-event-hubs-asa',
        title: 'Azure Event Hubs & Stream Analytics Windowing',
        subtitle: 'Capture live ByteBite order streams and compute real-time KPIs with SQL',
        readTimeMinutes: 8,
        storyHook:
          'Every time a ByteBite courier rides down the block, the mobile app emits a GPS and order-status ping. During Friday rush that hits 12,000 events per second. Writing each ping directly to Azure SQL would choke the database—Azure Event Hubs absorbs the burst and feeds Stream Analytics plus ADLS Gen2 Capture effortlessly.',
        sections: [
          {
            heading: 'Event Hubs: Partitions, Consumer Groups & Capture',
            body: [
              'Azure Event Hubs is a fully managed Kafka-compatible event streaming platform (it even exposes a Kafka endpoint so existing producers work by swapping the connection string). Inside a namespace, an Event Hub is split into Partitions—ordered append-only logs that allow parallel reads and writes.',
              'Consumer Groups give independent downstream apps their own offset cursor over the same stream: one group feeds Stream Analytics for live surge pricing alerts, while another feeds Databricks Structured Streaming. Turning on Event Hubs Capture automatically archives raw Avro/Parquet batches straight into bytebitedatalake raw/events/ with zero custom consumer code.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Multi-Lane Highway with Independent Dashcams',
              text: 'Partitions are parallel highway lanes—ordering is guaranteed only inside a single lane (same partition key, like order_id). Consumer Groups are separate viewers replaying the same tape at their own pace.',
            },
            tablePreview: {
              title: 'Stream Analytics Window Types for ByteBite',
              columns: ['Window Type', 'Overlap?', 'Key Behavior', 'ByteBite Example'],
              rows: [
                ['Tumbling', 'No', 'Fixed, contiguous, non-overlapping', 'Total orders every 5 minutes'],
                ['Hopping', 'Yes', 'Fixed size, slides by smaller hop', '10-min rolling avg updated every 1 min'],
                ['Sliding', 'Event-driven', 'Fires only when window contents change', 'Alert if >5 delayed orders in 2 min'],
                ['Session', 'Dynamic gap', 'Groups bursty events separated by idle gap', 'Customer app browse-to-checkout session'],
              ],
              caption: 'Always use TIMESTAMP BY event_time so windows group by when orders happened, not when Azure received them.',
            },
          },
          {
            heading: 'Windowed SQL in Azure Stream Analytics',
            body: [
              'Azure Stream Analytics (ASA) lets data engineers transform live Event Hubs JSON streams using familiar SQL. The query below calculates 5-minute tumbling order volume and revenue per city and writes anomalies to Power BI or Azure SQL.',
            ],
            codeBlocks: [
              {
                title: 'ASA SQL: 5-minute tumbling revenue & surge alert',
                language: 'sql',
                code: `SELECT
    city,
    System.Timestamp() AS window_end,
    COUNT(*) AS order_count,
    ROUND(SUM(order_total_usd), 2) AS gross_revenue_usd,
    ROUND(AVG(prep_minutes), 1) AS avg_prep_mins
INTO [gold-metrics-output]
FROM [bytebite-orders-eh] TIMESTAMP BY order_created_at
GROUP BY
    city,
    TumblingWindow(minute, 5)
HAVING COUNT(*) >= 10;`,
                explanation: 'Computes non-overlapping 5-minute order aggregates by event time and filters cities with at least 10 orders.',
                runnable: false,
                expectedOutput: `city      window_end                 order_count  gross_revenue_usd  avg_prep_mins
--------  -------------------------  -----------  -----------------  -------------
Austin    2026-12-13T19:05:00.000Z   148          4219.50            18.4
Seattle   2026-12-13T19:05:00.000Z   96           2844.10            21.2`,
              },
            ],
          },
          {
            heading: 'Partition Key Selection & Throughput Scaling',
            body: [
              'Choosing a poor partition key—such as a single city that generates 60% of dinner traffic—creates hot partitions where one consumer falls behind while others sit idle. Partition by high-cardinality keys like order_id or restaurant_id hash so throughput spreads evenly.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Event Hub Partition Count Is Fixed After Creation',
              text: 'On Basic and Standard tiers, you cannot increase the partition count of an Event Hub after creating it. Plan headroom upfront (e.g., 8 to 32 partitions) based on expected peak consumer parallelism.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite wants to monitor a 10-minute rolling average delivery time that refreshes every 2 minutes using Azure Stream Analytics. Which window function matches that requirement?',
          options: [
            'TumblingWindow(minute, 10)',
            'HoppingWindow(minute, 10, 2)',
            'SessionWindow(minute, 10, 2)',
            'SnapshotWindow()',
          ],
          answer: 'HoppingWindow(minute, 10, 2)',
          explanation: 'A Hopping Window defines a fixed window duration (10 minutes) that advances forward in overlapping steps (every 2 minutes).',
        },
        toolbox: ['Azure Event Hubs', 'Partitions', 'Consumer Groups', 'Event Hubs Capture', 'Stream Analytics', 'Tumbling vs Hopping Windows'],
      },
      {
        id: 'az-adf-core',
        title: 'Azure Data Factory Core Architecture',
        subtitle: 'Connect ByteBite sources and orchestrate ELT pipelines using Linked Services, Datasets & IRs',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite pulls daily data from three places: an Azure SQL orders database, a partner SFTP server hosting restaurant invoices, and an on-prem kitchen POS database. Azure Data Factory (ADF) acts as the central orchestrator connecting all three into bytebitedatalake without brittle cron scripts.',
        sections: [
          {
            heading: 'The Five Building Blocks of ADF',
            body: [
              'Every Azure Data Factory solution separates connection details, schema pointers, orchestration logic, and compute execution. Linked Services define connection strings and auth (such as Managed Identity to bytebitedatalake or Key Vault secret references). Datasets describe the shape and location of data inside a Linked Service (for example, raw/orders/orders.parquet).',
              'Pipelines group ordered Activities—like Copy Data, Lookup, Databricks Notebook, or Web Hook—connected by dependency arrows (Succeeded, Failed, Completed, Skipped). Integration Runtimes (IRs) provide the actual compute engine that executes those activities.',
            ],
            tablePreview: {
              title: 'ADF Integration Runtime Types',
              columns: ['IR Type', 'Where Compute Runs', 'Network Access', 'ByteBite Use Case'],
              rows: [
                ['Azure IR', 'Serverless Microsoft cloud', 'Public cloud or Managed VNet', 'Copy Azure SQL → ADLS Gen2'],
                ['Self-Hosted IR (SHIR)', 'Your VM / on-prem server', 'Private corporate / on-prem DB', 'Pull kitchen POS SQL Server'],
                ['Azure-SSIS IR', 'Managed SSIS cluster', 'VNet / Cloud', 'Lift-and-shift legacy .dtsx packages'],
              ],
              caption: 'Use Azure IR with Managed Virtual Network enabled when connecting to Private Endpoint storage like bytebitedatalake.',
            },
            callout: {
              type: 'brain-tip',
              title: 'Kitchen Plumbing Analogy',
              text: 'Linked Services are the water pipes, Datasets are labeled ingredients sitting on the counter, Activities are cooking steps, Pipelines are the recipe card, and Integration Runtimes are the chefs actually doing the work.',
            },
          },
          {
            heading: 'Parameterizing Linked Services & Datasets',
            body: [
              'Instead of creating 30 separate datasets for orders, customers, menus, and couriers, ByteBite creates one parameterized ADLS Gen2 Parquet dataset accepting container, folderPath, and fileName parameters. Reusing metadata keeps Git branches clean and makes CI/CD promotion from dev to prod painless.',
            ],
            codeBlocks: [
              {
                title: 'Inspect ADF pipelines and create a parameterized pipeline run via CLI',
                language: 'bash',
                code: `az datafactory pipeline list \\
  --factory-name adf-bytebite-ingest-prod \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --query "[].{Name:name, Folder:folder.name}" \\
  --output table

az datafactory pipeline create-run \\
  --factory-name adf-bytebite-ingest-prod \\
  --resource-group rg-bytebite-lakehouse-eastus2 \\
  --name pl_ingest_table_to_raw \\
  --parameters table_name=orders watermark_date=2026-12-13`,
                explanation: 'Lists deployed pipelines and triggers a parameterized ingestion run for the ByteBite orders table.',
                runnable: false,
                expectedOutput: `Name                      Folder
------------------------  ---------------
pl_ingest_table_to_raw    01_ingestion
pl_silver_transform_dbx   02_lakehouse

{
  "runId": "9f8e7d6c-5432-4100-aaaa-bbbbccccdddd"
}`,
              },
            ],
          },
          {
            heading: 'Git Integration & Safe CI/CD Promotion',
            body: [
              'Always connect ADF to Azure DevOps Git or GitHub in dev so every pipeline edit creates a pull request and JSON ARM artifact. Deploy compiled ARM templates (via adf_publish branch) into staging and production factories—never edit production pipelines directly in the portal.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Store Secrets in Key Vault, Never Inside Linked Services',
              text: 'Use ADF System-Assigned Managed Identity whenever the target supports Entra ID. For external SFTP passwords or API tokens, point the Linked Service directly to Azure Key Vault rather than pasting credentials inline.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite needs Azure Data Factory to pull nightly CSV sales exports from an on-premises kitchen server sitting behind a corporate firewall with no public IP. Which Integration Runtime must be deployed?',
          options: [
            'Default AutoResolveIntegrationRuntime (Azure IR)',
            'Self-Hosted Integration Runtime (SHIR) installed inside the corporate network',
            'Azure-SSIS Integration Runtime',
            'Azure Cloud Shell runtime',
          ],
          answer: 'Self-Hosted Integration Runtime (SHIR) installed inside the corporate network',
          explanation: 'A Self-Hosted IR runs on a Windows machine inside your private network and initiates outbound TLS connections to ADF so no inbound firewall ports are needed.',
        },
        toolbox: ['Linked Services', 'Datasets', 'Pipelines & Activities', 'Azure IR', 'Self-Hosted IR', 'Git CI/CD'],
      },
      {
        id: 'az-adf-copy-dataflows',
        title: 'ADF Copy Activity, Mapping Data Flows, Control Flow & Triggers',
        subtitle: 'Choose between blazing-fast Copy Activity and visual Spark transforms, scheduled cleanly',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite originally ran simple SQL-to-ADLS table dumps through Mapping Data Flows and got hit with a surprisingly large Spark cluster bill. Moving raw ingestion to Copy Activity and reserving Data Flows (or Databricks) for complex joins cut orchestration costs by 75%.',
        sections: [
          {
            heading: 'Copy Activity vs. Mapping Data Flows',
            body: [
              'Copy Activity is ADF high-throughput ELT workhorse—it moves bytes from source to sink (for example, Azure SQL orders table to bytebitedatalake raw/orders/) billed by Data Integration Units (DIUs) with zero cluster startup overhead. It excels at bulk loads, incremental watermark reads, and format conversion (CSV to Parquet).',
              'Mapping Data Flows offer a drag-and-drop visual designer that compiles down to Apache Spark running on managed Azure IR clusters. Use them for code-free row-level joins, SCD Type 2 upserts, and derived columns—keeping in mind cluster spin-up takes 1-3 minutes unless you enable Quick Reuse.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Moving Truck vs. Mobile Kitchen',
              text: 'Copy Activity is a box truck moving crates from SQL to raw/ fast and cheap. Mapping Data Flows is a food truck that cooks and reshapes ingredients while driving—handy, but pricier per minute.',
            },
            tablePreview: {
              title: 'ADF Trigger Types Compared',
              columns: ['Trigger Type', 'Fires When', 'Backfill Support', 'ByteBite Use Case'],
              rows: [
                ['Schedule Trigger', 'Wall-clock cron (e.g., 02:00 UTC)', 'No automatic slices', 'Daily full refresh of menu catalog'],
                ['Tumbling Window', 'Fixed periodic time slices', 'Yes (built-in retry & backfill)', 'Hourly incremental orders watermark'],
                ['Storage Event', 'Blob created/deleted (Event Grid)', 'Event-driven', 'Kick off validation on raw/ upload'],
                ['Custom Event', 'Event Grid custom topic', 'Event-driven', 'Downstream BI trigger after gold load'],
              ],
              caption: 'Use Tumbling Window triggers whenever you need strict time-slice dependencies or easy historical backfills.',
            },
          },
          {
            heading: 'Metadata-Driven Loops with Lookup & ForEach',
            body: [
              'Rather than cloning 25 identical Copy Activities, ByteBite stores active table names and watermark columns in a metadata table. A Lookup activity reads the list, and a ForEach activity loops over @activity("LookupTables").output.value in parallel, combined with If Condition blocks to skip empty or weekend-only feeds.',
            ],
            codeBlocks: [
              {
                title: 'Dynamic ADF expressions inside a ForEach Copy Activity',
                language: 'text',
                code: `ForEach Items expression:
@activity('LookupActiveTables').output.value

Copy Source SQL query (incremental watermark):
SELECT *
FROM dbo.@{item().table_name}
WHERE updated_at > '@{trigger().outputs.windowStartTime}'
  AND updated_at <= '@{trigger().outputs.windowEndTime}'

Copy Sink ADLS Gen2 path:
raw/@{item().table_name}/dt=@{formatDateTime(trigger().outputs.windowStartTime, 'yyyy-MM-dd')}/`,
                explanation: 'Uses Tumbling Window system variables and metadata items to ingest multiple ByteBite tables incrementally into partitioned raw folders.',
                runnable: false,
                expectedOutput: `Parallel iteration 1 -> raw/orders/dt=2026-12-13/orders_00.parquet (42,180 rows)
Parallel iteration 2 -> raw/customers/dt=2026-12-13/customers_00.parquet (1,204 rows)
Parallel iteration 3 -> raw/menu_items/dt=2026-12-13/menu_items_00.parquet (310 rows)`,
              },
            ],
          },
          {
            heading: 'Avoiding Hidden Data Flow Charges',
            body: [
              'In Mapping Data Flows, setting a long Time-to-Live (TTL) keeps idle Spark clusters warm and billing by the core-hour. Use TTL only during bursty sequential micro-batches and turn off Debug Mode as soon as you finish testing in the browser.',
            ],
            callout: {
              type: 'watch-out',
              title: 'ForEach Defaults to Sequential = False (Max 20-50 Parallel)',
              text: 'If a single source database has strict connection limits, cap the ForEach Batch Count (for example, 4) so parallel Copy Activities do not overwhelm your production ByteBite OLTP SQL database.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite needs to run an hourly incremental orders load where every missed hour can be automatically backfilled using windowStartTime and windowEndTime. Which ADF trigger should you configure?',
          options: [
            'Schedule Trigger',
            'Tumbling Window Trigger',
            'Blob Events Trigger',
            'Manual Trigger',
          ],
          answer: 'Tumbling Window Trigger',
          explanation: 'Tumbling Window triggers maintain contiguous, non-overlapping time slices with built-in windowStartTime/windowEndTime variables, dependencies, and backfill support.',
        },
        toolbox: ['Copy Activity', 'Mapping Data Flows', 'Lookup & ForEach', 'If Condition', 'Schedule Trigger', 'Tumbling Window Trigger'],
      },
    ],
  },
  {
    id: 'az-ch5-databases',
    track: 'azure',
    numberLabel: 'Lesson 5',
    title: 'Databases on Azure',
    tagline: 'Pick the right operational database across Azure SQL, Cosmos DB, PostgreSQL Flexible Server, and Redis.',
    summary:
      'Compare Azure SQL Database service tiers (DTU, vCore, Serverless, Hyperscale, Managed Instance) for transactional orders. Design Cosmos DB partition keys, RU budgets, consistency levels, and Change Feed pipelines, and pair PostgreSQL Flexible Server with Azure Cache for Redis for low-latency menu lookups.',
    topics: [
      {
        id: 'az-sql-db-mi',
        title: 'Azure SQL Database, Serverless, Hyperscale & Managed Instance',
        subtitle: 'Run reliable relational checkout transactions without babysitting SQL Server VMs',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite migrated its legacy SQL Server orders database to Azure, the team had to pick between single Azure SQL Database, Managed Instance, and SQL on VMs. Knowing where DTU, vCore, Serverless auto-pause, and Hyperscale shine saved both migration weekends and 40% in compute spend.',
        sections: [
          {
            heading: 'Deployment Options & DTU vs. vCore Purchasing',
            body: [
              'Azure SQL comes in three flavors: Azure SQL Database (fully managed PaaS for single/elastic modern apps), Azure SQL Managed Instance (nearly 100% SQL Server engine compatibility including SQL Agent, Cross-DB queries, and Service Broker for easy lift-and-shift), and SQL Server on Azure VMs (full OS control).',
              'Azure SQL Database offers two pricing models. DTU bundles CPU, memory, and I/O into one simple score (great for quick sizing). vCore decouples compute cores from storage, supports Azure Hybrid Benefit discounts, and unlocks Serverless and Hyperscale tiers.',
            ],
            tablePreview: {
              title: 'Azure SQL Service Tiers for ByteBite',
              columns: ['Tier / Option', 'Max Storage', 'Key Superpower', 'ByteBite Fit'],
              rows: [
                ['General Purpose', '4 TB', 'Balanced cost/performance', 'Standard internal ops apps'],
                ['Serverless (vCore)', '4 TB', 'Auto-scale + auto-pause to 0 compute', 'Dev/staging DBs idle overnight'],
                ['Business Critical', '4 TB', 'Local NVMe SSD + read scale-out', 'Peak dinner-rush checkout OLTP'],
                ['Hyperscale', '100 TB+', 'Rapid backups & decoupled log/pages', 'Massive multi-year order history'],
                ['Managed Instance', '16 TB', 'SQL Agent + cross-DB queries', 'Legacy SQL Server lift-and-shift'],
              ],
              caption: 'Serverless auto-pause bills only storage while paused, though the first query after waking sees a brief warm-up delay.',
            },
            callout: {
              type: 'brain-tip',
              title: 'Combo Meal vs. A La Carte',
              text: 'DTU is a fast-food combo meal—one number covers CPU, RAM, and I/O. vCore is ordering a la carte so you can pair exact cores with Hyperscale storage and bring existing SQL Server licenses.',
            },
          },
          {
            heading: 'Provisioning a Serverless Azure SQL Database',
            body: [
              'For dev and QA environments that run only during engineering work hours, Serverless auto-pause drops compute cost to zero after 60 minutes of inactivity.',
            ],
            codeBlocks: [
              {
                title: 'Create an Azure SQL Server and Serverless database via CLI',
                language: 'bash',
                code: `az sql server create \\
  --name sql-bytebite-dev-eus2 \\
  --resource-group rg-bytebite-db-eastus2 \\
  --location eastus2 \\
  --enable-ad-only-auth \\
  --external-admin-principal-type Group \\
  --external-admin-name "ByteBite-DB-Admins"

az sql db create \\
  --resource-group rg-bytebite-db-eastus2 \\
  --server sql-bytebite-dev-eus2 \\
  --name db-bytebite-orders-dev \\
  --edition GeneralPurpose \\
  --compute-model Serverless \\
  --family Gen5 \\
  --capacity 2 \\
  --auto-pause-delay 60`,
                explanation: 'Creates an Entra-only Azure SQL server and a 2-vCore Serverless database that auto-pauses after 60 idle minutes.',
                runnable: false,
                expectedOutput: `{
  "name": "db-bytebite-orders-dev",
  "sku": { "name": "GP_S_Gen5", "tier": "GeneralPurpose", "capacity": 2 },
  "autoPauseDelay": 60,
  "status": "Online"
}`,
              },
            ],
          },
          {
            heading: 'Choosing Managed Instance vs. Single Database',
            body: [
              'Pick Azure SQL Database for greenfield microservices and modern pipelines. Pick Managed Instance only when legacy stored procedures depend on SQL Server Agent jobs, Linked Servers, or cross-database joins that would be costly to refactor during migration.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Beware Serverless Auto-Pause on Production APIs',
              text: 'If a customer-facing checkout API hits a paused Serverless database, the first request stalls for 30 to 60 seconds while compute resumes. Reserve auto-pause for dev/test or intermittent batch jobs.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite is lifting and shifting a legacy SQL Server application that relies heavily on SQL Server Agent jobs and cross-database queries inside the same instance. Which Azure SQL option minimizes code rewrites?',
          options: [
            'Azure SQL Database Basic (DTU)',
            'Azure SQL Managed Instance',
            'Azure Cosmos DB for NoSQL',
            'Azure Cache for Redis',
          ],
          answer: 'Azure SQL Managed Instance',
          explanation: 'Managed Instance delivers nearly full SQL Server engine compatibility including SQL Agent, Service Broker, and cross-database queries without managing OS patching.',
        },
        toolbox: ['Azure SQL Database', 'DTU vs vCore', 'Serverless Auto-Pause', 'Hyperscale', 'Managed Instance', 'Entra-only Auth'],
      },
      {
        id: 'az-cosmos-db',
        title: 'Azure Cosmos DB: Partition Keys, RUs, Consistency & Change Feed',
        subtitle: 'Serve global single-digit millisecond order tracking at massive elastic scale',
        readTimeMinutes: 8,
        storyHook:
          'When ByteBite launched live order tracking in 12 countries, diners refreshed their delivery screen every few seconds. Azure Cosmos DB kept p99 reads under 8 ms globally—until a poor partition key choice caused a hot partition warning during peak lunch hour.',
        sections: [
          {
            heading: 'Partition Keys & Request Units (RUs)',
            body: [
              'Azure Cosmos DB is a globally distributed, multi-model NoSQL database (supporting NoSQL JSON, MongoDB, Cassandra, Gremlin, and Table APIs). Every container scales horizontally using a Partition Key you pick at creation time. A good partition key has high cardinality and evenly distributes both storage and read/write traffic (for example, /customer_id or /order_id).',
              'Every operation costs Request Units (RU/s)—a normalized measure of CPU, memory, and I/O. A 1 KB point read by id + partition key costs exactly 1 RU, while cross-partition queries scan multiple physical partitions and burn far more RUs.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of RUs as Database Currency',
              text: 'Point reads (knowing both id and partition key) cost 1 coin. Filtering without the partition key sends search parties into every filing room and drains your coin budget fast.',
            },
            tablePreview: {
              title: 'The 5 Cosmos DB Consistency Levels (Strongest → Fastest)',
              columns: ['Level', 'Read Guarantee', 'Latency / RU Cost', 'ByteBite Example'],
              rows: [
                ['Strong', 'Always latest committed write', 'Highest latency, 2x read RU', 'Financial wallet balance'],
                ['Bounded Staleness', 'Lags by at most K versions or T time', 'Moderate', 'Order status sync across regions'],
                ['Session (Default)', 'Read-your-own-writes per session', 'Low latency, 1x RU', 'Customer viewing own cart/order'],
                ['Consistent Prefix', 'Never sees out-of-order writes', 'Low latency, 1x RU', 'Live courier tracking breadcrumbs'],
                ['Eventual', 'No ordering guarantee', 'Lowest latency & cheapest', 'Restaurant review star counts'],
              ],
              caption: 'Session is the sweet-spot default for almost every user-facing ByteBite workflow.',
            },
          },
          {
            heading: 'Change Feed for Real-Time Downstream Analytics',
            body: [
              'The Cosmos DB Change Feed emits a persistent, ordered log of every insert and update inside a container. ByteBite attaches an Azure Function or Databricks Structured Streaming reader to the Change Feed to push fresh order JSON straight into bytebitedatalake silver/orders/ without hammering the OLTP database with SELECT polls.',
            ],
            codeBlocks: [
              {
                title: 'Python SDK: Point read and partition-scoped query in Cosmos DB',
                language: 'python',
                code: `from azure.cosmos import CosmosClient
from azure.identity import DefaultAzureCredential

client = CosmosClient(
    url="https://cosmos-bytebite-prod.documents.azure.com:443/",
    credential=DefaultAzureCredential(),
)
container = client.get_database_client("bytebite").get_container_client("orders")

# Cheap 1-RU point read (uses both id and partition_key)
order = container.read_item(item="ord_9012", partition_key="cust_445")

# Partition-scoped query (stays inside ONE physical partition)
query = "SELECT c.id, c.status, c.total FROM c WHERE c.status = @status"
items = list(container.query_items(
    query=query,
    parameters=[{"name": "@status", "value": "out_for_delivery"}],
    partition_key="cust_445",
))
print(order["status"], len(items))`,
                explanation: 'Authenticates via Entra ID DefaultAzureCredential and keeps both operations strictly within a single partition key.',
                runnable: false,
                expectedOutput: `out_for_delivery 1`,
              },
            ],
          },
          {
            heading: 'Avoid Hot Partitions & Unbounded Keys',
            body: [
              'Never pick low-cardinality fields like /status or /country—all "delivered" orders would pile into one 20 GB logical partition and throttle writes (HTTP 429). If no single field has enough spread, use Hierarchical Partition Keys (up to 3 levels, e.g., /city, /restaurant_id, /order_id).',
            ],
            callout: {
              type: 'watch-out',
              title: 'You Cannot Change a Partition Key In-Place',
              text: 'If you pick a bad partition key on a Cosmos DB container, you must create a new container with the better key and migrate documents using the Change Feed or ADF.',
            },
          },
        ],
        exercise: {
          prompt: 'Which Cosmos DB consistency level is the default and guarantees that a ByteBite diner immediately sees the order they just placed without paying the latency cost of Strong consistency?',
          options: [
            'Strong',
            'Session',
            'Consistent Prefix',
            'Eventual',
          ],
          answer: 'Session',
          explanation: 'Session consistency guarantees monotonic reads and read-your-own-writes within a client session while keeping single-digit millisecond latency.',
        },
        toolbox: ['Cosmos DB', 'Partition Keys', 'Request Units (RUs)', '5 Consistency Levels', 'Change Feed', 'HTTP 429 Throttling'],
      },
      {
        id: 'az-postgres-redis',
        title: 'Azure Database for PostgreSQL & Azure Cache for Redis',
        subtitle: 'Combine open-source relational power with sub-millisecond menu caching',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite restaurant menu pages get hammered by 40,000 reads per minute even though menu prices change maybe once a day. Putting Azure Cache for Redis in front of Azure Database for PostgreSQL Flexible Server cut database CPU from 88% down to 14% overnight.',
        sections: [
          {
            heading: 'Azure Database for PostgreSQL Flexible Server',
            body: [
              'Flexible Server is Microsoft modern managed PostgreSQL offering (replacing the legacy Single Server). It runs on dedicated Linux VMs with zone-redundant High Availability, automatic minor patching, PgBouncer built-in connection pooling, and popular extensions like PostGIS (critical for ByteBite delivery-radius queries) and pgvector.',
              'You can stop/start Flexible Server in dev environments to save compute costs and integrate directly with VNet Private Access so no database ports are exposed publicly.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Library Reading Room vs. Sticky Note on Your Desk',
              text: 'PostgreSQL is the full library holding every relational table accurately. Redis is a sticky note on your desk holding today popular burger menu so you answer diners in under 1 millisecond without walking to the stacks.',
            },
            tablePreview: {
              title: 'PostgreSQL Flexible Server vs. Azure Cache for Redis',
              columns: ['Dimension', 'PostgreSQL Flexible Server', 'Azure Cache for Redis'],
              rows: [
                ['Data Model', 'ACID relational tables + JSONB', 'In-memory key-value / structures'],
                ['Typical Latency', '2-15 ms', '< 1 ms'],
                ['Persistence', 'Durable disk + PITR backups', 'Volatile cache (optional RDB/AOF)'],
                ['Scaling', 'Vertical + read replicas', 'Sharding (Enterprise / Cluster)'],
                ['ByteBite Role', 'Source of truth for restaurants/menus', 'Hot menu cache, rate limiting, carts'],
              ],
              caption: 'Always use the Cache-Aside pattern: check Redis first, query PostgreSQL on cache miss, and populate Redis with a TTL.',
            },
          },
          {
            heading: 'Cache-Aside Pattern in Python',
            body: [
              'When a diner opens a restaurant menu, ByteBite checks Redis key menu:{restaurant_id}. On a hit, the JSON returns in under a millisecond. On a miss, the app fetches from PostgreSQL, stores the result in Redis with a 15-minute TTL, and serves the diner.',
            ],
            codeBlocks: [
              {
                title: 'Cache-Aside lookup for ByteBite menu JSON',
                language: 'python',
                code: `import json

def get_restaurant_menu(redis_client, pg_conn, restaurant_id: str) -> dict:
    cache_key = f"menu:{restaurant_id}"
    cached = redis_client.get(cache_key)
    if cached:
        return json.loads(cached)

    with pg_conn.cursor() as cur:
        cur.execute(
            "SELECT item_id, name, price_usd FROM menu_items WHERE restaurant_id = %s",
            (restaurant_id,),
        )
        rows = [{"id": r[0], "name": r[1], "price": float(r[2])} for r in cur.fetchall()]

    payload = {"restaurant_id": restaurant_id, "items": rows}
    redis_client.setex(cache_key, 900, json.dumps(payload))  # 15-min TTL
    return payload`,
                explanation: 'Checks Redis first for sub-millisecond reads, falling back to PostgreSQL on cache miss with a 900-second expiration.',
                runnable: false,
                expectedOutput: `Cache miss  -> queried PostgreSQL (11.4 ms), stored menu:rest_101 (TTL 900s)
Cache hit   -> returned menu:rest_101 from Redis (0.6 ms)`,
              },
            ],
          },
          {
            heading: 'Preventing Connection Exhaustion & Cache Stampedes',
            body: [
              'Serverless microservices can accidentally open thousands of idle PostgreSQL connections—turn on the built-in PgBouncer pooler inside Flexible Server settings to multiplex them cleanly. On Redis, invalidate menu:{restaurant_id} immediately when a restaurant edits a price so diners never check out with stale prices.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Set a TTL on Redis Keys',
              text: 'Writing keys without an expiration (TTL) slowly fills Redis memory until eviction kicks in—dropping hot session or rate-limit keys unpredictably during peak hours.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite microservices running on Azure Functions occasionally hit "too many clients already" errors on Azure Database for PostgreSQL Flexible Server during traffic bursts. Which built-in feature resolves this directly?',
          options: [
            'Enable the built-in PgBouncer connection pooler',
            'Disable SSL encryption on PostgreSQL',
            'Move Redis keys to Archive storage tier',
            'Remove all TTLs from Redis',
          ],
          answer: 'Enable the built-in PgBouncer connection pooler',
          explanation: 'PgBouncer pools and reuses backend database connections across thousands of short-lived client requests without exhausting PostgreSQL memory.',
        },
        toolbox: ['PostgreSQL Flexible Server', 'PostGIS', 'PgBouncer', 'Azure Cache for Redis', 'Cache-Aside Pattern', 'TTL'],
      },
    ],
  },
  {
    id: 'az-ch6-bigdata',
    track: 'azure',
    numberLabel: 'Lesson 6',
    title: 'Big Data & Lakehouse Platforms',
    tagline: 'Unify ByteBite analytics with Azure Databricks, Unity Catalog, and Synapse pools—and choose the right engine every time.',
    summary:
      'Connect Azure Databricks securely to bytebitedatalake using Unity Catalog and Managed Identities. Query raw/silver Parquet with Azure Synapse Serverless SQL Pools, distribute fact tables across Dedicated SQL Pools, and master the Synapse vs. Databricks vs. ADF architectural decision matrix.',
    topics: [
      {
        id: 'az-databricks-integration',
        title: 'Azure Databricks, ADLS Gen2 & Unity Catalog Integration',
        subtitle: 'Govern medallion Delta Lake tables cleanly with Managed Identities—no legacy pass-through hacks',
        readTimeMinutes: 8,
        storyHook:
          'Years ago, ByteBite engineers mounted bytebitedatalake into Databricks using hardcoded storage keys and dbutils.fs.mount(). One leaked notebook exposed the whole lake. Migrating to Unity Catalog External Locations backed by an Access Connector Managed Identity gave every analyst fine-grained SQL permissions with zero secrets.',
        sections: [
          {
            heading: 'How Azure Databricks Integrates with ADLS Gen2',
            body: [
              'Azure Databricks is a first-party Azure service built directly with Databricks, featuring Microsoft Entra ID single sign-on, VNet injection (private worker nodes with no public IPs), and native integration with ADLS Gen2 via abfss:// endpoints.',
              'Unity Catalog acts as the unified governance layer across all Databricks workspaces—tracking tables, volumes, views, row filters, column masks, and lineage across bytebitedatalake. Instead of legacy credential pass-through or DBFS mounts, Unity Catalog uses an Azure Databricks Access Connector (a Managed Identity resource) granted Storage Blob Data Contributor on bytebitedatalake.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Master Keycard Inside a Librarian Desk',
              text: 'The Access Connector Managed Identity is the only badge allowed to open ADLS Gen2. Users ask Unity Catalog for silver.orders, and Unity Catalog verifies their SQL GRANT before lending temporary access.',
            },
            tablePreview: {
              title: 'ByteBite ADLS Gen2 Authentication Evolution in Databricks',
              columns: ['Approach', 'Secret Exposure', 'Governance', 'Recommendation'],
              rows: [
                ['Storage Account Key / DBFS mount', 'High (static key)', 'All-or-nothing', 'Deprecated — avoid'],
                ['Entra ID Credential Pass-Through', 'None', 'ADLS ACLs only (no table grants)', 'Legacy — deprecated'],
                ['Unity Catalog + Access Connector MI', 'None (Managed Identity)', 'Table, row, column + lineage', 'Modern standard (recommended)'],
              ],
              caption: 'Unity Catalog replaces both DBFS mounts and legacy Entra ID pass-through with centralized SQL governance.',
            },
          },
          {
            heading: 'Creating Storage Credentials & External Locations',
            body: [
              'Once an Azure admin creates the Access Connector and assigns Storage Blob Data Contributor on bytebitedatalake, a Databricks metastore admin registers the External Location and builds governed medallion tables on top of Delta Lake.',
            ],
            codeBlocks: [
              {
                title: 'Unity Catalog SQL: Register gold external location and query orders',
                language: 'sql',
                code: `-- Register ADLS Gen2 path using Managed Identity credential
CREATE EXTERNAL LOCATION bytebite_gold_loc
URL 'abfss://gold@bytebitedatalake.dfs.core.windows.net/'
WITH (STORAGE CREDENTIAL bytebite_mi_cred)
COMMENT 'Governed gold layer for ByteBite analytics';

-- Create governed Delta table backed by ADLS Gen2
CREATE TABLE IF NOT EXISTS bytebite_prod.gold.daily_revenue
USING DELTA
LOCATION 'abfss://gold@bytebitedatalake.dfs.core.windows.net/daily_revenue';

GRANT SELECT ON TABLE bytebite_prod.gold.daily_revenue TO bi_analysts;

SELECT order_date, city, SUM(revenue_usd) AS total_rev
FROM bytebite_prod.gold.daily_revenue
GROUP BY order_date, city
ORDER BY order_date DESC
LIMIT 5;`,
                explanation: 'Binds the ADLS Gen2 gold container to a Managed Identity credential, creates a governed Delta table, and grants read access to BI analysts.',
                runnable: false,
                expectedOutput: `order_date  city     total_rev
----------  -------  ---------
2026-12-12  Austin   84210.45
2026-12-12  Seattle  61890.20`,
              },
            ],
          },
          {
            heading: 'Securing Workspaces with VNet Injection & Private Link',
            body: [
              'Deploy Azure Databricks into your own ByteBite VNet subnets (snet-databricks-pub and snet-databricks-priv) with Secure Cluster Connectivity (No Public IP) enabled. Combined with Private Endpoints to bytebitedatalake, all Spark shuffle and Delta reads stay completely private.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid Mixing DBFS Mounts with Unity Catalog',
              text: 'Unity Catalog disables legacy workspace-level /mnt/ mounts by default on shared access mode clusters. Always reference tables by three-level namespace (catalog.schema.table) or abfss:// URLs governed by External Locations.',
            },
          },
        ],
        exercise: {
          prompt: 'Which Azure Databricks mechanism securely connects Unity Catalog to bytebitedatalake without storing storage account keys or using deprecated credential pass-through?',
          options: [
            'Paste the Storage Account Key into cluster Spark config',
            'Azure Databricks Access Connector (Managed Identity) with Storage Credential & External Location',
            'Anonymous public blob access on the gold container',
            'Hardcode a service principal client secret inside every notebook',
          ],
          answer: 'Azure Databricks Access Connector (Managed Identity) with Storage Credential & External Location',
          explanation: 'An Access Connector uses a Managed Identity to authenticate ADLS Gen2 access securely, while Unity Catalog enforces fine-grained table/row/column permissions.',
        },
        toolbox: ['Azure Databricks', 'Unity Catalog', 'Access Connector MI', 'External Locations', 'abfss://', 'VNet Injection'],
      },
      {
        id: 'az-synapse-pools',
        title: 'Azure Synapse Analytics: Serverless, Dedicated & Spark Pools',
        subtitle: 'Query ADLS Gen2 on demand with OPENROWSET and model star schemas with MPP distributions',
        readTimeMinutes: 8,
        storyHook:
          'A ByteBite finance analyst needed to inspect 50 GB of raw Parquet orders inside bytebitedatalake once a month—far too rare to justify an always-on warehouse. Synapse Serverless SQL Pools ran the query in 9 seconds for roughly $0.25 with zero infrastructure left running.',
        sections: [
          {
            heading: 'The Three Analytics Engines Inside Synapse',
            body: [
              'Azure Synapse Analytics bundles data pipelines, SQL analytics, and Spark inside one unified workspace. Serverless SQL Pools (pay-per-TB scanned, zero cluster management) query Parquet, Delta, CSV, and JSON directly inside bytebitedatalake using T-SQL OPENROWSET.',
              'Dedicated SQL Pools (formerly SQL DW) are provisioned MPP (Massively Parallel Processing) data warehouses scaled in DWUs for high-concurrency enterprise BI. Apache Spark Pools provide serverless notebooks for Python/Scala ETL and Delta transformations.',
            ],
            tablePreview: {
              title: 'Dedicated SQL Pool Distribution Strategies',
              columns: ['Distribution', 'How Data Spreads', 'Best Table Type', 'ByteBite Example'],
              rows: [
                ['ROUND_ROBIN (Default)', 'Evenly across 60 distributions', 'Staging / landing tables', 'stg_orders_load'],
                ['HASH (column)', 'Deterministic hash on join key', 'Large fact tables (>60M rows)', 'fact_orders (HASH order_id / cust_id)'],
                ['REPLICATE', 'Full copy on every compute node', 'Small dimension tables (<2 GB)', 'dim_restaurants, dim_menu_items'],
              ],
              caption: 'Matching HASH keys across joined fact tables eliminates expensive cross-node data movement (ShuffleMove).',
            },
            callout: {
              type: 'brain-tip',
              title: 'Pay-Per-Query Taxi vs. Dedicated Company Bus',
              text: 'Serverless SQL Pool is a metered taxi—pay only for the terabytes you scan, great for ad-hoc exploration. Dedicated SQL Pool is a company bus you reserve and pause overnight when nobody rides.',
            },
          },
          {
            heading: 'Querying ADLS Gen2 with Serverless SQL OPENROWSET',
            body: [
              'Using filepath() partition pruning inside OPENROWSET prevents Synapse from scanning years of old folders and keeps both latency and per-TB bills tiny.',
            ],
            codeBlocks: [
              {
                title: 'Synapse Serverless SQL: Query partitioned Delta/Parquet orders in bytebitedatalake',
                language: 'sql',
                code: `SELECT
    r.filepath(1) AS order_date,
    r.city,
    COUNT_BIG(*) AS total_orders,
    SUM(r.total_amount) AS gross_sales_usd
FROM OPENROWSET(
    BULK 'https://bytebitedatalake.dfs.core.windows.net/silver/orders/dt=*/*.parquet',
    FORMAT = 'PARQUET'
) AS r
WHERE r.filepath(1) >= '2026-12-01'
GROUP BY r.filepath(1), r.city
ORDER BY order_date DESC;`,
                explanation: 'Reads silver Parquet files directly from ADLS Gen2 while pruning folders older than 2026-12-01 via filepath(1).',
                runnable: false,
                expectedOutput: `order_date  city     total_orders  gross_sales_usd
----------  -------  ------------  ---------------
2026-12-12  Austin   18420         512490.80
2026-12-12  Seattle  12105         341820.15`,
              },
            ],
          },
          {
            heading: 'Dedicated SQL Pool Cost & Performance Hygiene',
            body: [
              'Dedicated SQL Pools bill continuously until paused. Automate evening pause/resume schedules for non-24/7 BI warehouses, and use HASH distributions on high-cardinality join keys rather than leaving giant fact tables on the ROUND_ROBIN default.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Dedicated Pools Always Use 60 Distributions',
              text: 'Do not place a small 50 MB lookup table in a giant HASH distribution—skew and overhead hurt performance. Use REPLICATE for dimension tables under 2 GB so joins execute locally on every compute node.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite has a 1.2 billion row fact_orders table and a 150 MB dim_restaurants dimension table inside a Synapse Dedicated SQL Pool. Which distribution pair minimizes data shuffling during joins?',
          options: [
            'ROUND_ROBIN for both tables',
            'HASH(restaurant_id) on fact_orders and REPLICATE on dim_restaurants',
            'REPLICATE on fact_orders and HASH(restaurant_id) on dim_restaurants',
            'HASH(order_status) on both tables',
          ],
          answer: 'HASH(restaurant_id) on fact_orders and REPLICATE on dim_restaurants',
          explanation: 'HASH distributes the large fact table evenly across 60 distributions, while REPLICATE caches a full copy of the small dimension table on every node to avoid ShuffleMove.',
        },
        toolbox: ['Synapse Serverless SQL', 'OPENROWSET', 'Dedicated SQL Pool', 'HASH vs ROUND_ROBIN vs REPLICATE', 'Spark Pools', 'filepath()'],
      },
      {
        id: 'az-synapse-vs-databricks-adf',
        title: 'Synapse vs. Databricks vs. ADF: Choosing the Right Tool',
        subtitle: 'Stop debating tools—pick the cleanest Azure data architecture for every ByteBite workload',
        readTimeMinutes: 7,
        storyHook:
          'Every Azure data architecture interview asks the same question: "When do you use ADF, when do you use Databricks, and when do you use Synapse?" Real-world ByteBite teams rarely pick just one—they compose each tool for its exact strength while keeping cost and complexity low.',
        sections: [
          {
            heading: 'Side-by-Side Comparison Matrix',
            body: [
              'Azure Data Factory (ADF) shines at data ingestion, 90+ native connectors, hybrid on-prem Self-Hosted IR pulls, and workflow orchestration. Azure Databricks leads on heavy PySpark/Scala engineering, Delta Lake medallion pipelines, streaming, and ML/AI workloads with Photon acceleration and Unity Catalog.',
              'Azure Synapse Analytics brings T-SQL MPP warehousing, pay-per-TB Serverless SQL ad-hoc lake querying, and unified portal tooling for SQL-heavy Microsoft BI teams (with Microsoft Fabric increasingly unifying Synapse workloads for greenfield projects).',
            ],
            tablePreview: {
              title: 'ByteBite Architecture Matrix: ADF vs. Databricks vs. Synapse',
              columns: ['Dimension', 'Azure Data Factory (ADF)', 'Azure Databricks', 'Azure Synapse Analytics'],
              rows: [
                ['Primary Strength', 'Ingestion & orchestration', 'Spark, Delta Lake, ML/AI', 'SQL DW + Serverless lake queries'],
                ['Ideal Personas', 'Data engineers / ETL ops', 'DEs, ML & Analytics engineers', 'BI devs & T-SQL architects'],
                ['Connectors', '90+ native (+ Self-Hosted IR)', 'Via Spark / Auto Loader / ADF', 'Synapse Pipelines + SQL'],
                ['Compute Cost Model', 'DIU / activity run + IR', 'DBU + Azure VM (Photon opt.)', 'DWU (Dedicated) / TB (Serverless)'],
                ['Best ByteBite Role', 'Ingest POS/SQL → raw/', 'raw/ → silver/ → gold/ Delta', 'Serve BI star schema & ad-hoc SQL'],
              ],
              caption: 'Modern Azure lakehouses commonly pair ADF (ingest/orchestrate) + Databricks (transform/ML) + SQL Warehouse / Power BI (serve).',
            },
            callout: {
              type: 'brain-tip',
              title: 'Think of a Restaurant Team',
              text: 'ADF is the delivery driver bringing fresh groceries to the back door. Databricks is the prep and grill chef transforming raw ingredients into dishes and specials. Synapse SQL is the dining room buffet serving crisp plates to analysts fast.',
            },
          },
          {
            heading: 'The Reference ByteBite Azure Lakehouse Flow',
            body: [
              'Below is the end-to-end blueprint ByteBite runs in production—each tool stays cleanly inside its lane with bytebitedatalake (ADLS Gen2) as the single source of truth.',
            ],
            codeBlocks: [
              {
                title: 'ByteBite Azure Lakehouse End-to-End Architecture',
                language: 'text',
                code: `[Sources]
  Azure SQL (orders) ──┐
  On-Prem POS SQL   ───┼──► Azure Data Factory (Copy + SHIR) ──► raw/ (ADLS Gen2)
  Courier GPS Apps  ───┴──► Event Hubs + Capture             ──► raw/events/

[Transformation & ML]
  raw/ ──► Azure Databricks (Delta Live / PySpark + Unity Catalog) ──► silver/ ──► gold/

[Serving & BI]
  gold/ ──► Databricks SQL / Synapse Serverless SQL (OPENROWSET) ──► Power BI Dashboards`,
                explanation: 'Separates ingestion (ADF/Event Hubs), lakehouse transformation (Databricks), and BI serving (SQL/Power BI) over one ADLS Gen2 account.',
                runnable: false,
                expectedOutput: `End-to-end SLA: batch raw->gold < 18 min | streaming GPS latency < 3 sec`,
              },
            ],
          },
          {
            heading: 'Avoiding Tool Overlap & Double Bills',
            body: [
              'Do not run identical Spark transformations in ADF Mapping Data Flows, Synapse Spark, AND Databricks all inside the same project. Standardize transformation code in one engine (typically Databricks for engineering-heavy Delta teams, or SQL/dbt for warehouse-first teams) so debugging, CI/CD, and governance stay unified.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Synapse Pipelines vs. Standalone ADF',
              text: 'Synapse Pipelines share almost the same UI and engine as ADF, so if you already run standalone ADF do not duplicate ingestion inside Synapse Pipelines unless you have a strict single-workspace consolidation requirement.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite wants to ingest data from an on-premises kitchen SQL Server, run heavy PySpark streaming + Delta Lake medallion merges with Unity Catalog governance, and power ML delivery-ETA predictions. Which combination is the strongest fit?',
          options: [
            'ADF (with Self-Hosted IR) for ingestion + Azure Databricks for Spark, Delta & ML',
            'Only Azure Cache for Redis with no storage account',
            'Dedicated SQL Pool alone for both on-prem ingestion and Python ML training',
            'Blob Archive tier with manual CSV downloads',
          ],
          answer: 'ADF (with Self-Hosted IR) for ingestion + Azure Databricks for Spark, Delta & ML',
          explanation: 'ADF handles hybrid on-prem ingestion cleanly via Self-Hosted IR, while Azure Databricks excels at PySpark, Delta Lake, streaming, ML, and Unity Catalog governance.',
        },
        toolbox: ['ADF vs Databricks vs Synapse', 'Reference Lakehouse', 'Medallion Architecture', 'Self-Hosted IR', 'Unity Catalog', 'Microsoft Fabric'],
      },
    ],
  },
];

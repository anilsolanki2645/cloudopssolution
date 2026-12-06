import type { Chapter } from '../types/curriculum';

export const linuxChapters: Chapter[] = [
  {
    id: 'linux-mod1',
    track: 'linux',
    numberLabel: 'Module 1',
    title: 'Linux Filesystem & Command-Line Essentials',
    tagline: 'Navigating cloud servers without a mouse',
    summary:
      'Master the Linux directory hierarchy (/etc, /var, /home, /usr), absolute vs. relative paths, inspecting live logs with tail and grep, and chaining commands with pipes.',
    topics: [
      {
        id: 'linux-filesystem-nav',
        title: 'The Linux Directory Tree & Navigation (`pwd`, `ls`, `cd`, `find`)',
        subtitle: 'Why every cloud VM runs Linux—and how to find anything in seconds',
        readTimeMinutes: 7,
        storyHook:
          'You just SSH’d into a brand-new Ubuntu cloud server to check why your Python Flask app stopped responding. There is no desktop, no Start menu, and no mouse—just a blinking `$` prompt. Where do config files, app logs, and user scripts live?',
        sections: [
          {
            heading: 'Everything Starts at Root (`/`)',
            body: [
              'Unlike Windows drive letters (`C:\\`, `D:\\`), Linux uses a single unified inverted tree starting at **`/` (root)**. Every disk, USB drive, config file, and network mount lives somewhere under `/`.',
              'Knowing the purpose of the top-level directories saves hours during production incidents: configuration lives in `/etc`, logs live in `/var/log`, and your personal workspace lives in `/home/username` (`~`).',
            ],
            tablePreview: {
              title: 'Essential Linux Directories for CloudOps',
              columns: ['Path', 'Purpose', 'Real-World Example'],
              rows: [
                ['/', 'Root of the entire filesystem', 'Top-level anchor for all paths'],
                ['/home/anil (~)', 'User home directory', 'Your scripts, SSH keys (~/.ssh), project files'],
                ['/etc', 'System & service configuration files', '/etc/nginx/nginx.conf, /etc/fstab'],
                ['/var/log', 'Application & system log files', '/var/log/syslog, /var/log/nginx/error.log'],
                ['/tmp', 'Temporary scratch files', 'Cleared automatically on reboot'],
                ['/usr/local/bin', 'User-installed CLI binaries', 'Custom tools, terraform, kubectl'],
              ],
            },
          },
          {
            heading: 'Absolute vs. Relative Paths & Finding Files',
            body: [
              'An **absolute path** always starts with `/` (like `/var/log/syslog`) and works no matter where you currently stand. A **relative path** starts from your current working directory (`./app.py` or `../configs/`).',
              'Use `pwd` to print where you are, `ls -lah` to list hidden files with human-readable sizes, and `find` to locate files by name or modification time.',
            ],
            codeBlocks: [
              {
                title: 'Essential Navigation & Discovery Commands',
                language: 'bash',
                code: `# Check current directory and list all files (including hidden .env files)
pwd
ls -lah

# Jump to Nginx config directory, then return to previous directory
cd /etc/nginx
cd -

# Find all .log files larger than 10MB inside /var/log
find /var/log -type f -name "*.log" -size +10M`,
                explanation:
                  '`cd -` toggles back to your previous directory—a huge time-saver when jumping between `/etc` and `/var/log`!',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'CloudOps Bridge: Linux Is the Operating System of the Cloud',
              text: 'Over 90% of cloud VMs (AWS EC2, Azure VMs, GCP Compute Engine), Docker containers, and Kubernetes worker nodes run Linux. Mastering these paths means you can debug any container or VM confidently.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the difference between `/` (root) and `/root`?',
            a: '`/` is the top-level filesystem root. `/root` is the personal home directory of the `root` superuser account (regular users live in `/home/<name>`).',
          },
          {
            q: 'Why do dotfiles like `.bashrc` or `.env` stay hidden in plain `ls`?',
            a: 'Any filename starting with a dot (`.`) is treated as hidden by convention so config files don’t clutter everyday listings. Always pass `-a` (`ls -a` or `ls -lah`) when inspecting a project folder.',
          },
        ],
        exercise: {
          prompt:
            'You are currently in `/home/anil/app`. Which command takes you to the system log directory without guessing how many `../` steps are needed?',
          options: ['cd var/log', 'cd /var/log', 'cd ~/var/log', 'pwd /var/log'],
          answer: 'cd /var/log',
          explanation:
            'Starting with a leading slash (`/var/log`) makes it an absolute path, so it works from any current directory.',
        },
        toolbox: [
          '`pwd` prints your working directory; `ls -lah` shows permissions, sizes, and hidden files.',
          '`/etc` holds configs, `/var/log` holds logs, and `~` is your `/home/<user>` directory.',
          '`find <path> -name "*.log"` locates files recursively across directories.',
        ],
      },
      {
        id: 'linux-streams-grep-pipes',
        title: 'Inspecting Files, Streams, `grep` & Pipes (`|`)',
        subtitle: 'Slicing gigabyte log files without opening a slow text editor',
        readTimeMinutes: 7,
        storyHook:
          'Production is throwing `502 Bad Gateway` errors and `/var/log/nginx/error.log` is 450 MB. Opening it in a GUI editor would freeze your terminal—how do CloudOps engineers pinpoint the exact failing line in two seconds?',
        sections: [
          {
            heading: 'Standard Streams & Viewing Files Safely (`head`, `tail`, `less`)',
            body: [
              'Every Linux command has three standard streams: **stdin (`0`)** for input, **stdout (`1`)** for normal output, and **stderr (`2`)** for error messages.',
              'Never `cat` a 500 MB log file! Use `head -n 20` for the top lines, `tail -n 50` for the bottom, `tail -f` to stream new lines live as requests arrive, and `less` to scroll smoothly without loading the whole file into RAM.',
            ],
            codeBlocks: [
              {
                title: 'Inspecting Logs & Searching With grep',
                language: 'bash',
                code: `# Watch live errors as they happen
tail -f /var/log/nginx/error.log

# Search case-insensitively (-i) with line numbers (-n) across a directory (-r)
grep -rin "connection refused" /var/log/nginx/

# Count how many 500 errors occurred in access.log using a pipe (|)
grep " 500 " /var/log/nginx/access.log | wc -l

# Save error lines to a file while keeping stderr separate
grep "ERROR" app.log > errors_only.txt 2> grep_warnings.log`,
                explanation:
                  'The pipe operator (`|`) connects the **stdout** of the command on the left directly into the **stdin** of the command on the right—letting you chain small, focused tools together.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Redirection Cheat Sheet: `>` vs `>>` vs `2>&1`',
              text: '`>` overwrites a file; `>>` appends to a file; `2>` redirects errors (`stderr`); `&>` or `> out.log 2>&1` captures BOTH normal output and errors into the same log file—essential for cron jobs!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does `grep` + `|` feel faster than writing a Python script for quick log checks?',
            a: 'Unix tools like `grep`, `awk`, `sort`, `uniq`, and `wc` are compiled C binaries that stream line-by-line with tiny memory footprints. For quick ad-hoc log triage, a 1-line pipe beats writing a script; for structured ETL or API calls, Python wins.',
          },
        ],
        exercise: {
          prompt:
            'Which command counts how many lines in `server.log` contain the word `TIMEOUT` (regardless of uppercase/lowercase)?',
          options: [
            'grep -i "TIMEOUT" server.log | wc -l',
            'cat server.log > TIMEOUT | wc',
            'tail -f server.log | grep TIMEOUT',
            'find server.log -name "TIMEOUT"',
          ],
          answer: 'grep -i "TIMEOUT" server.log | wc -l',
          explanation:
            '`grep -i` performs a case-insensitive match, and piping `|` into `wc -l` counts the matching lines.',
        },
        toolbox: [
          'Use `tail -f` to watch live logs and `less` for large files.',
          '`grep -rin "pattern" path` searches recursively with line numbers.',
          'Chain commands with `|` (pipe) and redirect output with `>` (overwrite) or `>>` (append).',
        ],
      },
    ],
  },
  {
    id: 'linux-mod2',
    track: 'linux',
    numberLabel: 'Module 2',
    title: 'Permissions, Processes, Networking & Services',
    tagline: 'Securing files and keeping production services alive',
    summary:
      'Decode Linux file permissions (rwx / 755 / 600), manage ownership with chown and sudo, inspect running processes and open ports, and control daemons with systemd.',
    topics: [
      {
        id: 'linux-permissions-chmod',
        title: 'Users, Ownership & Permissions (`chmod`, `chown`, `sudo`)',
        subtitle: 'Why SSH rejects a 644 private key—and how octal permissions work',
        readTimeMinutes: 8,
        storyHook:
          'You copy your `.pem` SSH key onto a new workstation and run `ssh ubuntu@server`, but Linux refuses with `WARNING: UNPROTECTED PRIVATE KEY FILE! Permissions 0644 are too open.` Why does one number difference block you from logging in?',
        sections: [
          {
            heading: 'Reading `ls -l` Permission Strings',
            body: [
              'Every file and directory has three permission groups: **User/Owner (`u`)**, **Group (`g`)**, and **Others (`o`)**. Each group can have **Read (`r` = 4)**, **Write (`w` = 2)**, and **Execute (`x` = 1)**.',
              'Add the digits together for each group to get the 3-digit octal mode! For example, `rwxr-xr-x` = `(4+2+1)(4+0+1)(4+0+1)` = **`755`** (standard for scripts and directories), while `rw-------` = **`600`** (owner read/write only—required for SSH private keys!).',
            ],
            tablePreview: {
              title: 'Common Octal Permission Modes',
              columns: ['Octal', 'Symbolic', 'Meaning', 'When to Use'],
              rows: [
                ['600', '-rw-------', 'Owner read/write only', 'SSH private keys (~/.ssh/id_rsa, .pem), .env secrets'],
                ['644', '-rw-r--r--', 'Owner write, everyone read', 'Config files, HTML/CSS, regular text files'],
                ['755', '-rwxr-xr-x', 'Owner all, group/others read+exec', 'Bash scripts, executables, web directories'],
                ['700', 'drwx------', 'Owner full access only', '~/.ssh directory'],
              ],
            },
            codeBlocks: [
              {
                title: 'Fixing Permissions & Ownership',
                language: 'bash',
                code: `# Lock down an SSH private key so ssh accepts it
chmod 600 ~/.ssh/cloudops-key.pem

# Make a deployment script executable
chmod +x deploy.sh   # or: chmod 755 deploy.sh

# Give the www-data user and group ownership of web files
sudo chown -R www-data:www-data /var/www/cloudopssolution`,
                explanation:
                  'Notice how `sudo` temporarily elevates privileges for a single administrative command—never stay logged in as `root` for everyday work.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Run `chmod 777` in Production!',
              text: 'Setting `777` gives every user and compromised service on the machine full read, write, and execute rights. Always apply the Principle of Least Privilege (`644` for files, `755` for scripts/dirs, `600` for secrets).',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What does Execute (`x`) mean on a **directory**?',
            a: 'On a file, `x` lets you run it as a program. On a directory, `x` means permission to **enter (`cd`)** into the directory and access files inside it!',
          },
        ],
        exercise: {
          prompt: 'Which permission mode should you set on a `.env` file containing database passwords so only the file owner can read or edit it?',
          options: ['chmod 777 .env', 'chmod 644 .env', 'chmod 600 .env', 'chmod 755 .env'],
          answer: 'chmod 600 .env',
          explanation:
            '`600` (`rw-------`) grants read and write only to the file owner and zero access to group or other users.',
        },
        toolbox: [
          'Read (`4`) + Write (`2`) + Execute (`1`) sum per tier: User, Group, Others.',
          'Use `chmod 600` for secrets/SSH keys, `chmod 755` for scripts, and `chown` to change owner/group.',
          'Avoid `chmod 777`; use `sudo` for targeted admin commands.',
        ],
      },
      {
        id: 'linux-processes-systemd-net',
        title: 'Processes, Ports & `systemd` Services (`ps`, `ss`, `systemctl`)',
        subtitle: 'Keeping APIs, databases, and background workers running 24/7',
        readTimeMinutes: 7,
        storyHook:
          'You started your Python Flask app over SSH, closed your laptop, and five minutes later the website went down. Why did closing SSH kill your app—and how do real servers keep services running and auto-restarting after a crash or reboot?',
        sections: [
          {
            heading: 'Inspecting Processes & Listening Ports',
            body: [
              'Use `ps aux | grep python` to find running processes and their Process ID (**PID**), `top` or `htop` to spot CPU/RAM hogs, and `kill <PID>` (or `kill -9 <PID>` as a last resort) to stop stuck processes.',
              'To verify whether a web server or database is actually listening on a port (like `:80`, `:443`, `:3306`, or `:5000`), run **`ss -tulpn`** and test HTTP endpoints locally with **`curl -I`**.',
            ],
            codeBlocks: [
              {
                title: 'Process, Port & Service Diagnostics',
                language: 'bash',
                code: `# Find a running Gunicorn/Python process
ps aux | grep gunicorn

# List all listening TCP/UDP ports and which process owns them
sudo ss -tulpn

# Test local HTTP health endpoint headers
curl -I http://127.0.0.1:8000/health

# Manage a production service with systemd
sudo systemctl status nginx
sudo systemctl restart cloudops-api
sudo systemctl enable cloudops-api   # Auto-start on server reboot

# Inspect recent logs from a systemd service
sudo journalctl -u cloudops-api -n 50 --no-pager`,
                explanation:
                  'Running production apps under **`systemd`** ensures they stay alive after you disconnect SSH, restart automatically on crash, and log cleanly to `journalctl`.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: '`SIGTERM` (`kill`) vs. `SIGKILL` (`kill -9`)',
              text: 'Plain `kill <PID>` sends `SIGTERM` (signal 15), politely asking the app to close database connections and flush buffers before exiting. Only use `kill -9 <PID>` (`SIGKILL`) if a process is completely frozen and ignores `SIGTERM`.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does `systemctl enable` not immediately start a service?',
            a: '`enable` configures the service to start automatically at boot time; `start` (or `enable --now`) starts it immediately!',
          },
        ],
        exercise: {
          prompt: 'Which command checks if your service is listening on TCP port 5000 and shows the owning process?',
          options: ['ls -la :5000', 'sudo ss -tulpn | grep 5000', 'chmod 5000', 'pwd 5000'],
          answer: 'sudo ss -tulpn | grep 5000',
          explanation:
            '`ss -tulpn` lists listening TCP/UDP sockets with numeric ports and process info; piping to `grep 5000` filters for port 5000.',
        },
        toolbox: [
          '`ps aux` and `top` inspect running processes; `kill` sends `SIGTERM` for graceful shutdown.',
          '`ss -tulpn` and `curl -I` verify open ports and HTTP responses.',
          '`systemctl start|restart|status|enable` + `journalctl -u <service>` manage production daemons.',
        ],
      },
    ],
  },
  {
    id: 'linux-mod3',
    track: 'linux',
    numberLabel: 'Module 3',
    title: 'Bash Scripting, Cron & CloudOps Automation',
    tagline: 'Automating backups, health checks, and deployments',
    summary:
      'Write defensive Bash scripts with set -euo pipefail, variables, conditionals, loops, and exit codes, and schedule recurring jobs with cron and passwordless SSH.',
    topics: [
      {
        id: 'bash-scripting-essentials',
        title: 'Defensive Bash Scripting: Variables, `if`, Loops & Exit Codes',
        subtitle: 'Turning repetitive terminal commands into reliable automation scripts',
        readTimeMinutes: 8,
        storyHook:
          'Typing the same five backup and health-check commands every morning is error-prone. Putting them in a `.sh` script helps—until one `cd` fails silently and `rm -rf` deletes the wrong directory! Let’s write Bash scripts the safe CloudOps way.',
        sections: [
          {
            heading: 'Shebang, Strict Mode & Variables',
            body: [
              'Every Bash script starts with a **shebang** (`#!/usr/bin/env bash`) on line 1, followed immediately by **`set -euo pipefail`**: `-e` stops on any command error, `-u` errors on undefined variables, and `-o pipefail` catches failures inside pipelines.',
              'In Bash, **no spaces** are allowed around `=` when assigning variables (`NAME="cloudops"`), and always quote `"$VAR"` when referencing them so spaces in filenames don’t break your script.',
            ],
            codeBlocks: [
              {
                title: 'Production-Safe Backup Script (`backup_db.sh`)',
                language: 'bash',
                code: `#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/sql"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
ARCHIVE="$BACKUP_DIR/app_backup_$TIMESTAMP.tar.gz"

mkdir -p "$BACKUP_DIR"

if [[ -d "/var/www/cloudopssolution" ]]; then
  tar -czf "$ARCHIVE" /var/www/cloudopssolution
  echo "Backup succeeded: $ARCHIVE"
else
  echo "Source directory missing!" >&2
  exit 1
fi

# Loop through retention check
for file in "$BACKUP_DIR"/*.tar.gz; do
  echo "Verified archive: $file"
done`,
                explanation:
                  'Notice `[[ -d ... ]]` checks if a directory exists, `>&2` sends error messages to `stderr`, and `exit 1` signals failure to callers or CI/CD runners (`exit 0` means success).',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Exit Codes (`$?`): 0 Means Success, Non-Zero Means Failure',
              text: 'In Linux and CI/CD pipelines (GitHub Actions, Render, Jenkins), exit code `0` means everything succeeded, while `1–255` means failure. Check the previous command’s status anytime with `echo $?`.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does `VAR = "hello"` (with spaces) fail in Bash?',
            a: 'Bash treats `VAR` as a command name and `=` as its first argument! Variable assignment in shell MUST have zero spaces around `=`: `VAR="hello"`.',
          },
        ],
        exercise: {
          prompt: 'What does `set -euo pipefail` at the top of a Bash script do?',
          options: [
            'Runs the script in the background as a daemon',
            'Exits on errors, fails on unset variables, and catches pipeline failures',
            'Automatically installs missing Linux packages',
            'Grants root sudo access to all commands in the file',
          ],
          answer: 'Exits on errors, fails on unset variables, and catches pipeline failures',
          explanation:
            '`-e` aborts on non-zero exit codes, `-u` catches typos in variable names, and `-o pipefail` ensures piped commands don’t hide failures.',
        },
        toolbox: [
          'Start scripts with `#!/usr/bin/env bash` and `set -euo pipefail`.',
          'Assign without spaces (`APP="api"`) and always double-quote expansions (`"$APP"`).',
          'Return `0` on success and non-zero (`exit 1`) on failure.',
        ],
      },
      {
        id: 'linux-cron-ssh-automation',
        title: 'Scheduling With `cron` & Passwordless SSH Automation',
        subtitle: 'Running nightly jobs and connecting servers securely with key pairs',
        readTimeMinutes: 7,
        storyHook:
          'Your `backup_db.sh` script works great when you run it manually—now how do you make it run automatically at 2:00 AM every night, and push backups over SSH without typing a password?',
        sections: [
          {
            heading: 'The 5-Field `crontab` Schedule',
            body: [
              '**`cron`** runs scheduled tasks in the background. Edit your user’s schedule with `crontab -e` and list active jobs with `crontab -l`.',
              'Each line has five time fields—**Minute (`0–59`), Hour (`0–23`), Day of Month (`1–31`), Month (`1–12`), Day of Week (`0–7`)**—followed by the command using **full absolute paths**!',
            ],
            tablePreview: {
              title: 'Cron Expression Examples',
              columns: ['Expression', 'Schedule Meaning'],
              rows: [
                ['0 2 * * *', 'Every day at 02:00 AM'],
                ['*/15 * * * *', 'Every 15 minutes'],
                ['30 4 * * 0', 'Every Sunday at 04:30 AM'],
                ['0 0 1 * *', 'Midnight on the 1st of every month'],
              ],
            },
            codeBlocks: [
              {
                title: 'Cron Job & SSH Key Setup',
                language: 'bash',
                code: `# Crontab entry: run backup daily at 2:00 AM and log stdout + stderr
0 2 * * * /usr/local/bin/backup_db.sh >> /var/log/db_backup.log 2>&1

# Generate an Ed25519 SSH key pair for secure server login
ssh-keygen -t ed25519 -C "ops@cloudopssolution.site"

# Copy your public key (~/.ssh/id_ed25519.pub) to a remote server
ssh-copy-id ubuntu@your-server-ip`,
                explanation:
                  'Never share your **private** key (`id_ed25519`); only the **public** key (`id_ed25519.pub`) is appended to `~/.ssh/authorized_keys` on the remote server.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'CloudOps Bridge: Cron -> Cloud Schedulers & GitHub Actions',
              text: 'Every modern cloud scheduler—AWS EventBridge, Kubernetes `CronJob`, GitHub Actions `on: schedule: cron:`, and Airflow DAG schedules—uses this exact 5-field cron syntax!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why did my cron job work in my terminal but fail in `crontab`?',
            a: 'Cron runs with a minimal `$PATH`! Always use **full absolute paths** inside scripts and crontab entries (e.g., `/usr/bin/python3` and `/usr/local/bin/backup_db.sh`), and redirect output to a log file (`>> /var/log/job.log 2>&1`) so you can see errors.',
          },
        ],
        exercise: {
          prompt: 'Which cron expression schedules a health-check script to run every 10 minutes?',
          options: ['10 * * * *', '*/10 * * * *', '0 10 * * *', '* * */10 * *'],
          answer: '*/10 * * * *',
          explanation:
            '`*/10` in the minute field triggers every 10 minutes (`0, 10, 20, 30, 40, 50`). `10 * * * *` would only run once per hour at minute 10.',
        },
        toolbox: [
          'Cron fields: `minute hour day-of-month month day-of-week` + absolute command path.',
          'Always redirect cron output (`>> /var/log/job.log 2>&1`) for debugging.',
          'Use `ssh-keygen -t ed25519` and keep private keys at `chmod 600`.',
        ],
      },
      {
        id: 'linux-ssh-tunneling-tmux',
        title: 'SSH Port Forwarding (`-L`/`-D`), ProxyJump Bastions & `tmux` Persistent Sessions',
        subtitle: 'Reaching private cloud databases safely and never losing long-running terminal work',
        readTimeMinutes: 8,
        storyHook:
          'Your company’s production Postgres database sits in a **private VPC subnet** with no public IP—only a locked-down Bastion host can reach it. Meanwhile, you started a 40-minute migration over SSH and your hotel Wi-Fi dropped! **SSH Tunneling (`-L`, `-J`)** and **`tmux`** are the two tools every CloudOps engineer relies on daily.',
        sections: [
          {
            heading: '1. SSH Local Port Forwarding (`-L`) & `ProxyJump` (`-J`)',
            body: [
              '• **Local Port Forwarding (`ssh -L`)**: Creates an encrypted tunnel from a port on your laptop (`localhost:5433`) through an SSH server to a private internal host (`internal-db:5432`). Your local DBeaver or `psql` connects to `localhost:5433` as if the private DB were on your laptop!',
              '• **Bastion Jump Host (`ssh -J`)**: Chains through a public Bastion server straight into a private EC2/VM in one command—**without** ever copying your private SSH key onto the Bastion.',
              '• **SOCKS5 Proxy (`ssh -D`)**: Opens a local dynamic proxy (`1080`) so your browser can temporarily view internal admin dashboards.',
            ],
            codeBlocks: [
              {
                title: 'SSH Tunnels, ProxyJump & `~/.ssh/config`',
                language: 'bash',
                code: `# 1. Tunnel local port 5433 -> private RDS database via a Bastion host
ssh -N -L 5433:prod-rds.internal:5432 ubuntu@bastion.cloudopssolution.site

# 2. Hop through a Bastion directly to a private worker VM (no key stored on Bastion!)
ssh -J ubuntu@bastion.cloudopssolution.site ubuntu@10.0.2.45

# 3. Save clean shortcuts in ~/.ssh/config
# Host prod-worker
#   HostName 10.0.2.45
#   User ubuntu
#   ProxyJump bastion`,
                explanation:
                  '`-N` tells SSH *"just forward ports, don’t open a remote shell"*. Combined with `~/.ssh/config`, `ssh prod-worker` handles the Bastion hop automatically.',
              },
            ],
          },
          {
            heading: '2. `tmux`: Survive Wi-Fi Drops & Split Your Terminal',
            body: [
              '**`tmux`** (Terminal Multiplexer) keeps shell sessions alive on the remote server even if your laptop sleeps or SSH disconnects.',
              'Start a named session with `tmux new -s deploy`, detach cleanly with `Ctrl+b` then `d`, and reattach hours later with `tmux attach -t deploy`!',
            ],
            codeBlocks: [
              {
                title: 'Essential `tmux` Commands',
                language: 'bash',
                code: `# Start a named persistent session before a long migration
tmux new -s db-migrate

# List active sessions after reconnecting to the server
tmux ls

# Reattach to your running session
tmux attach -t db-migrate

# Inside tmux (Prefix = Ctrl+b):
#   Ctrl+b d   -> Detach (leave commands running in background)
#   Ctrl+b %   -> Split pane vertically
#   Ctrl+b "   -> Split pane horizontally`,
                explanation:
                  'Any script running inside `tmux` continues executing on the server even if your SSH connection drops.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Start `tmux` Before Long Server Operations',
              text: 'Before running `apt upgrade`, large `rsync` transfers, or database migrations over SSH, run `tmux new -s work` first. If your VPN/Wi-Fi disconnects, your job won’t die mid-flight with `SIGHUP`!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why is `ssh -J` (`ProxyJump`) safer than SSH-ing to the Bastion and running `ssh` from there?',
            a: 'With `ProxyJump`, your private SSH key stays **exclusively on your laptop**—you never upload private keys to a shared Bastion host where other admins or attackers could steal them.',
          },
        ],
        exercise: {
          prompt:
            'Your Postgres database is only reachable from a Bastion (`bastion.example.com`) at `db.internal:5432`. Which command forwards `localhost:5433` on your laptop to that database over SSH?',
          options: [
            'ssh -N -L 5433:db.internal:5432 ubuntu@bastion.example.com',
            'ssh -J 5433:db.internal:5432 ubuntu@bastion.example.com',
            'tmux attach -t 5433',
            'ufw allow 5433',
          ],
          answer: 'ssh -N -L 5433:db.internal:5432 ubuntu@bastion.example.com',
          explanation:
            '`-L local_port:target_host:target_port` binds `localhost:5433` and tunnels traffic through the Bastion to `db.internal:5432`.',
        },
        toolbox: [
          '`ssh -N -L local:target:port user@bastion` tunnels private databases safely to `localhost`.',
          '`ssh -J bastion private-host` hops through jump hosts without storing keys on the bastion.',
          '`tmux new -s name` + `tmux attach -t name` protects long jobs from SSH disconnects.',
        ],
      },
      {
        id: 'linux-systemd-unit-files',
        title: 'Writing Custom `systemd` Service Units, Timers & Restart Policies',
        subtitle: 'Turning any Python or Go script into a self-healing Linux background service with scheduled timers',
        readTimeMinutes: 8,
        storyHook:
          'Running `python worker.py &` over SSH works—until the server reboots or your worker crashes at 2 AM and never comes back. On modern Linux (Ubuntu, Debian, Amazon Linux, RHEL), **`systemd`** is the built-in supervisor that starts your app on boot, restarts it on failure, captures logs in `journald`, and replaces brittle `cron` jobs with observable `systemd` timers.',
        sections: [
          {
            heading: '1. Anatomy of a Custom `.service` Unit File',
            body: [
              'Custom admin unit files live in **`/etc/systemd/system/<name>.service`**. Every service unit has three sections: `[Unit]` (description and boot ordering), `[Service]` (user, working directory, command, restart policy), and `[Install]` (`WantedBy=multi-user.target` so `enable` works on boot).',
              'Always set `User=` (never run app code as `root` unless required) and `Restart=on-failure` with `RestartSec=5` so transient crashes self-heal without spinning in a tight CPU loop.',
            ],
            codeBlocks: [
              {
                title: '/etc/systemd/system/cloudops-worker.service',
                language: 'text',
                code: `[Unit]
Description=CloudOps Queue Worker
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=appuser
WorkingDirectory=/opt/cloudops
EnvironmentFile=/etc/cloudops/worker.env
ExecStart=/opt/cloudops/.venv/bin/python /opt/cloudops/worker.py
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target`,
                explanation:
                  'Notice `ExecStart` uses **absolute paths** to both the virtualenv Python binary and the script—`systemd` does not load your interactive `~/.bashrc` `PATH`!',
              },
            ],
          },
          {
            heading: '2. Reloading, Enabling & Replacing `cron` With `systemd` Timers',
            body: [
              'Whenever you create or edit a unit file, run **`sudo systemctl daemon-reload`** first, then `enable --now` to start it immediately and on every future reboot.',
              'Need a scheduled job (like a nightly backup)? Pair a `Type=oneshot` `.service` with a **`.timer`** unit (`OnCalendar=daily`, `Persistent=true`). Unlike `cron`, `systemd` timers log cleanly to `journalctl`, avoid overlapping runs, and with `Persistent=true` catch up if the VM was powered off!',
            ],
            codeBlocks: [
              {
                title: 'Activate Service & Inspect Timer Schedule',
                language: 'bash',
                code: `# 1. Reload systemd after editing /etc/systemd/system/*.service
sudo systemctl daemon-reload

# 2. Enable on boot AND start immediately
sudo systemctl enable --now cloudops-worker.service

# 3. Check status, recent logs, and active timers
sudo systemctl status cloudops-worker
sudo journalctl -u cloudops-worker -f
systemctl list-timers --all`,
                explanation:
                  '`systemctl list-timers --all` shows the exact `NEXT` run time and `LAST` run result for every scheduled timer on the host.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Run `systemctl daemon-reload` After Edits',
              text: 'If you modify `/etc/systemd/system/cloudops-worker.service` and forget `sudo systemctl daemon-reload`, `systemctl restart` will silently keep running the old cached unit definition!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the difference between `Restart=always` and `Restart=on-failure`?',
            a: '`Restart=on-failure` restarts the service only if it exits with a non-zero exit code, signal, or timeout—respecting intentional clean stops (`exit 0`). `Restart=always` restarts even if the process exits cleanly with `0`.',
          },
        ],
        exercise: {
          prompt:
            'You edited `/etc/systemd/system/api.service` to change `EnvironmentFile`, then ran `sudo systemctl restart api`, and systemd warned you that the unit file changed on disk. What command must you run before restarting?',
          options: [
            'sudo systemctl daemon-reload',
            'sudo systemctl kill api',
            'crontab -e',
            'chmod +x /etc/systemd/system/api.service',
          ],
          answer: 'sudo systemctl daemon-reload',
          explanation:
            '`systemctl daemon-reload` tells systemd to re-read modified unit files from `/etc/systemd/system/` into memory.',
        },
        toolbox: [
          'Place custom units in `/etc/systemd/system/<name>.service` with absolute paths in `ExecStart=`.',
          'Use `User=`, `EnvironmentFile=`, `Restart=on-failure`, and `RestartSec=5` for resilient services.',
          'Run `sudo systemctl daemon-reload` after edits and `sudo systemctl enable --now <svc>` to activate.',
        ],
      },
    ],
  },
  {
    id: 'linux-mod4',
    track: 'linux',
    numberLabel: 'Module 4',
    title: 'Packages, Disk Space, Memory & Archives',
    tagline: 'Keeping cloud servers clean, updated, and never out of disk space',
    summary:
      'Install software safely with apt/dnf, diagnose "No space left on device" with df and du, check RAM with free -h, compress backups with tar, and create shortcuts with ln -s.',
    topics: [
      {
        id: 'linux-packages-apt-dnf',
        title: 'Package Managers (`apt`, `dnf`) & Downloading Tools (`curl`, `wget`)',
        subtitle: 'Like an App Store for your Linux server—no sketchy browser downloads needed',
        readTimeMinutes: 6,
        storyHook:
          'On your laptop you open a browser to download an installer. On a cloud server, there is no browser—instead, Linux gives you a built-in **package manager** (`apt` on Ubuntu/Debian, `dnf` on RHEL/Amazon Linux) that downloads verified software and all its dependencies in one line.',
        sections: [
          {
            heading: 'Refreshing the Catalog & Installing Software (`apt`)',
            body: [
              'Think of `sudo apt update` like refreshing your phone’s App Store so it knows the latest versions available—it does **not** install anything yet. Then `sudo apt install nginx` actually downloads and sets up the software.',
              'Want to download a script or archive directly from a URL? Use `curl -LO <url>` or `wget <url>`.',
            ],
            codeBlocks: [
              {
                title: 'Everyday Package Management Commands',
                language: 'bash',
                code: `# 1. Refresh the package list, then install Nginx & Python venv
sudo apt update
sudo apt install -y nginx python3-venv htop

# 2. Apply security updates safely
sudo apt upgrade -y

# 3. Remove an unused package and clean cached installers
sudo apt remove -y apache2
sudo apt autoremove -y

# 4. On Amazon Linux / RHEL / Fedora, use dnf instead of apt:
sudo dnf install -y nginx git`,
                explanation:
                  'Passing `-y` answers "Yes" automatically—essential inside automated provisioning scripts and Dockerfiles!',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Run `apt update` Before `apt install`',
              text: 'In fresh containers or cloud VMs, the local package index is often empty or outdated. Running `apt update && apt install -y <pkg>` ensures you never hit "Unable to locate package".',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the difference between `apt update` and `apt upgrade`?',
            a: '`apt update` only refreshes the price/version catalog from Ubuntu servers. `apt upgrade` actually downloads and installs newer versions of your installed packages.',
          },
        ],
        exercise: {
          prompt: 'Which command refreshes Ubuntu’s package catalog and installs `git` without prompting for confirmation?',
          options: [
            'sudo apt upgrade git',
            'sudo apt update && sudo apt install -y git',
            'sudo apt download git',
            'sudo chmod +x git',
          ],
          answer: 'sudo apt update && sudo apt install -y git',
          explanation:
            '`apt update` refreshes available package metadata, and `apt install -y git` installs `git` non-interactively.',
        },
        toolbox: [
          '`sudo apt update` refreshes the catalog; `sudo apt install -y <pkg>` installs.',
          'Use `apt` on Ubuntu/Debian and `dnf` on Amazon Linux/RHEL/Fedora.',
          'Use `apt autoremove -y` to clean up leftover dependencies.',
        ],
      },
      {
        id: 'linux-disk-memory-tar-links',
        title: 'Disk Space (`df`, `du`), Memory (`free`), `tar` & Symbolic Links (`ln -s`)',
        subtitle: 'Solving "No space left on device" in 30 seconds',
        readTimeMinutes: 7,
        storyHook:
          'Suddenly your database stops accepting writes with `ERROR: No space left on device`. How do you find out which room in the house is full (`df -h`), and which giant box is hogging all the floor space (`du -sh`)?',
        sections: [
          {
            heading: 'Checking Disks, Folders & RAM',
            body: [
              '**`df -h`** (Disk Free, human-readable) shows how full each mounted drive/partition is (`99%` = danger!).',
              '**`du -sh *`** (Disk Usage, summary) checks which folder inside your current directory is eating all that space—usually `/var/log`, old Docker images, or forgotten `.tar.gz` backups!',
              '**`free -h`** shows how much RAM and swap memory are currently available.',
            ],
            codeBlocks: [
              {
                title: 'Disk, Memory, Archives & Symlinks',
                language: 'bash',
                code: `# Check overall disk usage per filesystem (-h = GB/MB instead of bytes)
df -h

# Find the largest folders inside /var
sudo du -sh /var/* | sort -h

# Check RAM and swap usage
free -h

# Compress a folder into a .tar.gz archive, and extract it later
tar -czf site_backup.tar.gz /var/www/cloudopssolution
tar -xzf site_backup.tar.gz -C /tmp/restore

# Create a symbolic link (like a desktop shortcut)
ln -s /var/www/releases/v2 /var/www/current`,
                explanation:
                  'Zero-downtime deployments often point a symlink `/var/www/current` to `releases/v1`, upload `releases/v2`, and flip the symlink atomically with `ln -sfn`!',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Remember `tar` Flags Without Guessing',
              text: '`c` = **C**reate, `x` = e**X**tract, `z` = g**Z**ip compress, `f` = **F**ile name! So `-czf` creates a `.tar.gz` and `-xzf` extracts one.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'If I delete a symbolic link with `rm /var/www/current`, does it delete the real folder?',
            a: 'No! Removing a symlink only removes the shortcut—your original files in `/var/www/releases/v2` stay completely untouched.',
          },
        ],
        exercise: {
          prompt: 'Which command checks which subdirectories inside `/var/log` are consuming the most disk space, sorted from smallest to largest?',
          options: [
            'free -h /var/log',
            'sudo du -sh /var/log/* | sort -h',
            'df -h /var/log/*',
            'tar -xzf /var/log',
          ],
          answer: 'sudo du -sh /var/log/* | sort -h',
          explanation:
            '`du -sh` summarizes each item in human-readable units, and `sort -h` sorts human sizes (`K`, `M`, `G`) in order.',
        },
        toolbox: [
          '`df -h` checks drive capacity; `du -sh * | sort -h` finds giant folders; `free -h` checks RAM.',
          '`tar -czf out.tar.gz folder/` compresses; `tar -xzf out.tar.gz` extracts.',
          '`ln -s target link_name` creates a lightweight shortcut (symlink).',
        ],
      },
    ],
  },
  {
    id: 'linux-mod5',
    track: 'linux',
    numberLabel: 'Module 5',
    title: 'Networking, Firewalls & Log Text Processing',
    tagline: 'Debugging DNS/ports and slicing server logs with awk, sed & rsync',
    summary:
      'Troubleshoot connectivity with ping, dig, and curl, lock down server ports with ufw, sync files fast with rsync, and analyze logs in one line with cut, sort, uniq, awk, and sed.',
    topics: [
      {
        id: 'linux-networking-ufw-rsync',
        title: 'Networking, Firewalls (`ufw`) & Fast Transfers (`scp`, `rsync`)',
        subtitle: 'Checking DNS, opening only safe ports, and syncing deployments fast',
        readTimeMinutes: 7,
        storyHook:
          'You launched your web app on port `8000`, it works inside the server (`curl localhost:8000`), but nobody from the internet can reach it. Think of a firewall like a nightclub bouncer—if port `80` and `443` aren’t on the guest list, everyone gets blocked at the door!',
        sections: [
          {
            heading: 'DNS, Reachability & Firewalls (`dig`, `ping`, `ufw`)',
            body: [
              '**`dig cloudopssolution.site`** checks which IP address a domain name points to (like looking up a contact in your phonebook). **`curl -I https://...`** tests the real HTTP response headers.',
              '**`ufw`** (Uncomplicated Firewall) lets you deny all incoming traffic by default and allow **only** SSH (`22`), HTTP (`80`), and HTTPS (`443`).',
            ],
            codeBlocks: [
              {
                title: 'Networking, Firewall & File Sync Commands',
                language: 'bash',
                code: `# Check DNS A record and HTTP headers
dig +short cloudopssolution.site
curl -I https://www.cloudopssolution.site

# Configure a clean server firewall with ufw
sudo ufw default deny incoming
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'   # Ports 80 and 443
sudo ufw enable
sudo ufw status

# Sync only changed files to a remote server over SSH (much faster than scp!)
rsync -avz --progress ./dist/ ubuntu@your-server:/var/www/cloudopssolution/`,
                explanation:
                  '`scp` copies every file from scratch every time; **`rsync -avz`** compares timestamps/checksums and transfers *only* the files that changed, compressed (`-z`) over SSH.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Allow SSH BEFORE Running `ufw enable`!',
              text: 'If you set `ufw default deny incoming` and run `ufw enable` without running `sudo ufw allow OpenSSH` first, you will immediately lock yourself out of your own cloud server!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does `ping` sometimes time out even when a website loads fine in my browser?',
            a: 'Many cloud firewalls and load balancers block ICMP (`ping`) packets for security while still allowing HTTPS on port `443`. Always test websites with `curl -I` rather than relying solely on `ping`.',
          },
        ],
        exercise: {
          prompt: 'Which tool transfers a build folder to a remote server while skipping unchanged files to save time and bandwidth?',
          options: ['ping -c 4', 'rsync -avz', 'ufw status', 'dig +short'],
          answer: 'rsync -avz',
          explanation:
            '`rsync` performs delta transfers—skipping identical files and copying only new or modified bytes.',
        },
        toolbox: [
          '`dig +short domain` checks DNS; `curl -I url` checks real HTTP status.',
          '`ufw` locks down all ports except SSH (`22`) and web (`80`/`443`).',
          '`rsync -avz` syncs folders over SSH much faster than `scp`.',
        ],
      },
      {
        id: 'linux-awk-sed-pipelines',
        title: 'Log Analytics in One Line: `cut`, `sort`, `uniq`, `awk` & `sed`',
        subtitle: 'Turning raw 100,000-line server logs into instant answers',
        readTimeMinutes: 7,
        storyHook:
          'Imagine your site suddenly gets 50,000 requests in five minutes. Is it real traffic or one abusive bot hammering your server? You don’t need a Python script—five classic Linux filters piped together give you the Top 10 IPs in one second.',
        sections: [
          {
            heading: 'Picking Columns (`awk`, `cut`), Counting (`sort | uniq -c`) & Replacing Text (`sed`)',
            body: [
              '**`awk \'{print $1}\'`** splits each line by spaces and grabs column 1 (in Nginx/Apache logs, column `$1` is the visitor IP address!).',
              'Note a classic Unix quirk: **`uniq`** only collapses *adjacent* identical lines—so you ALWAYS run **`sort | uniq -c | sort -nr`** (sort first, count duplicates, then sort numerically in reverse!).',
              '**`sed`** (Stream Editor) finds and replaces text on the fly—handy for updating config values or masking passwords in logs.',
            ],
            codeBlocks: [
              {
                title: 'Real-World Log & Config Pipelines',
                language: 'bash',
                code: `# Find the Top 5 IP addresses hitting your Nginx access log
awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -nr | head -n 5

# Extract the 2nd comma-separated column from a CSV file
cut -d',' -f2 buzzers.csv | sort -u

# Preview replacing "http://" with "https://" in a config file (remove -i to preview first!)
sed 's|http://|https://|g' nginx.conf

# Edit in-place safely with a .bak backup copy
sed -i.bak 's/DEBUG=True/DEBUG=False/' .env`,
                explanation:
                  'Using `|` as the delimiter in `sed \'s|old|new|g\'` avoids ugly backslash escaping when your text contains URLs with `/`!',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'CloudOps & Data Engineering Bridge',
              text: 'Before loading a 2 GB raw CSV or server log into Python or a cloud warehouse, `head`, `cut`, `awk`, and `sort -u` let you inspect column delimiters, bad rows, and cardinality in seconds right from the terminal!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why did `uniq -c` show the same IP multiple times when I didn’t put `sort` before it?',
            a: '`uniq` only compares each line to the line directly above it for speed. Always pipe through `sort` first (`sort | uniq -c`) so identical lines sit next to each other!',
          },
        ],
        exercise: {
          prompt: 'Which pipeline prints the top 10 most frequent IP addresses (column 1) from `access.log`?',
          options: [
            "awk '{print $1}' access.log | uniq -c | head -n 10",
            "awk '{print $1}' access.log | sort | uniq -c | sort -nr | head -n 10",
            "sed 's/$1//' access.log | head -n 10",
            'cut -f1 access.log | wc -l',
          ],
          answer: "awk '{print $1}' access.log | sort | uniq -c | sort -nr | head -n 10",
          explanation:
            '`awk` extracts column 1, `sort` groups identical IPs together, `uniq -c` counts them, `sort -nr` ranks highest-to-lowest numerically, and `head -n 10` shows the top 10.',
        },
        toolbox: [
          '`awk \'{print $1}\'` grabs whitespace columns; `cut -d\',\' -f2` grabs CSV columns.',
          'Always use `sort | uniq -c | sort -nr` to rank top occurrences.',
          '`sed -i.bak \'s|old|new|g\' file` edits text safely with an automatic backup.',
        ],
      },
      {
        id: 'linux-perf-triage',
        title: 'Linux Performance Triage: `htop`, `iostat`, `vmstat`, `lsof` & `journalctl`',
        subtitle: 'Finding out whether a slow server is bottlenecked on CPU, RAM, Disk I/O, or open files',
        readTimeMinutes: 9,
        storyHook:
          'Users say *"the API is super slow!"* You SSH in, and `uptime` shows load average `12.4` on a 4-core VM. Is Python maxing out CPU, is the disk thrashing on swap, or did a process leak 10,000 open file descriptors? Five classic Linux tools tell you in 60 seconds.',
        sections: [
          {
            heading: '1. The USE Method Triage Map (CPU, Memory, Disk, Files & Logs)',
            body: [
              'Instead of guessing, check the four core subsystems in order—**CPU/Load (`htop`, `vmstat`) -> Memory/Swap (`vmstat`, `free -h`) -> Disk I/O (`iostat`) -> Open Files/Sockets (`lsof`) -> System Logs (`journalctl`)**.',
            ],
            tablePreview: {
              title: 'Linux Performance & Forensic Toolkit',
              columns: ['Tool', 'Subsystem', 'What Red Flag to Look For'],
              rows: [
                ['htop', 'CPU & Processes', '100% CPU cores, `D` state (uninterruptible I/O wait), or top RAM consumer.'],
                ['vmstat 1', 'CPU, RAM & Swap', '`si`/`so` > 0 (active swapping!) or `wa` > 20% (CPU waiting on slow disk).'],
                ['iostat -xz 1', 'Disk I/O', '`%util` near 100% or high `await` (ms) -> disk bottleneck.'],
                ['lsof', 'Open Files & Ports', '`lsof -i :8000` (who owns port 8000) or `lsof +L1` (deleted files still holding disk!).'],
                ['journalctl', 'Systemd Logs', '`journalctl -u nginx -p err -n 50` -> service crashes & kernel OOM kills.'],
              ],
            },
          },
          {
            heading: '2. Hands-On Triage Commands',
            body: [
              'A classic Linux surprise: `df -h` says `/var` is 100% full, even though you just deleted a 20 GB log file! Why? Because a running process still holds that deleted file open—**`lsof +L1`** reveals the exact PID so you can restart or reload it cleanly.',
            ],
            codeBlocks: [
              {
                title: '60-Second Linux Bottleneck Triage',
                language: 'bash',
                code: `# 1. Live CPU, swap-in/out (si/so), and I/O wait (wa) every 1 second
vmstat 1 5

# 2. Check disk latency (await) and utilization (%util)
iostat -xz 1 3

# 3. Find which process is listening on port 8000 (or holding deleted files!)
sudo lsof -i :8000
sudo lsof +L1

# 4. Inspect systemd service errors and kernel OOM kills since boot
sudo journalctl -u cloudops-api --since "30 min ago" -p err
sudo journalctl -k | grep -i -E "oom|killed process"`,
                explanation:
                  'In `vmstat`, if `si`/`so` (swap in/out) are non-zero and `wa` (I/O wait) is high, your server is out of RAM and thrashing disk.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Watch Out for `wa` (I/O Wait) vs. High Load Average',
              text: 'A high load average does **not** always mean CPU is busy! In Linux, processes stuck waiting on slow EBS/disk I/O (`D` state) also add to the load average—check `wa` in `vmstat` or `top` before blindly buying bigger CPUs.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'I deleted a huge log file with `rm`, so why does `df -h` still show 100% disk full?',
            a: 'Linux only frees the disk blocks after **every process closes its file handle** to that file. Run `sudo lsof +L1` to find the process still holding the `(deleted)` file open and reload/restart that service.',
          },
        ],
        exercise: {
          prompt:
            'You deleted a 30 GB log file, but `df -h` still reports the disk is 100% full. Which command finds the running process still holding that deleted file open?',
          options: [
            'sudo lsof +L1',
            'vmstat 1 5',
            'iostat -xz',
            'htop -u root',
          ],
          answer: 'sudo lsof +L1',
          explanation:
            '`lsof +L1` lists open files with link count < 1 (deleted on disk but still held open by a running PID).',
        },
        toolbox: [
          '`vmstat 1` spots active swapping (`si`/`so`) and disk I/O wait (`wa`) in seconds.',
          '`iostat -xz 1` measures disk saturation (`%util`) and latency (`await`).',
          '`lsof -i :port` finds port owners; `lsof +L1` finds deleted files still consuming disk.',
          '`journalctl -u <svc> -p err` and `journalctl -k` catch service errors and OOM kills.',
        ],
      },
      {
        id: 'linux-jq-yq-json-cli',
        title: 'Parsing Cloud APIs & Configs in Bash With `jq` and `yq`',
        subtitle: 'Querying, filtering, and transforming JSON and YAML cleanly without fragile `grep` or `sed` hacks',
        readTimeMinutes: 8,
        storyHook:
          'You run `aws ec2 describe-instances` or `kubectl get pods -o json` and get 4,000 lines of nested JSON. Trying to extract running instance IDs with `grep` and `awk` breaks the moment a field order changes. **`jq`** (for JSON) and **`yq`** (for YAML) let you slice, filter, and reshape structured cloud output in one reliable command.',
        sections: [
          {
            heading: '1. Essential `jq` Filters: `.[]`, `select()`, `map()` & `-r`',
            body: [
              'Think of `jq` as `awk` for JSON. The dot `.` is the whole object, `.items[]` unpacks an array into a stream of items, and `|` pipes those items into `select(...)` or object constructors `{id: .id, state: .state}`.',
              'Always pass **`-r` (raw output)** when storing a string in a Bash variable so `jq` strips the surrounding quotes (`"i-0abc123"` -> `i-0abc123`).',
            ],
            codeBlocks: [
              {
                title: 'Practical `jq` One-Liners for AWS, Docker & Kubernetes',
                language: 'bash',
                code: `# 1. List Pod name + phase for Pods NOT in Running state
kubectl get pods -A -o json | \\
  jq -r '.items[] | select(.status.phase != "Running") | [.metadata.namespace, .metadata.name, .status.phase] | @tsv'

# 2. Extract raw EC2 instance IDs where State == "running"
aws ec2 describe-instances | \\
  jq -r '.Reservations[].Instances[] | select(.State.Name == "running") | .InstanceId'

# 3. Build a clean summary JSON object from an API response
curl -s https://api.github.com/repos/kubernetes/kubernetes | \\
  jq '{stars: .stargazers_count, forks: .forks_count, default_branch: .default_branch}'`,
                explanation:
                  '`@tsv` formats arrays into clean tab-separated columns—perfect for piping into `column -t` or a Bash `while read` loop.',
              },
            ],
          },
          {
            heading: '2. Editing & Querying YAML Safely With `yq`',
            body: [
              'Every Kubernetes manifest, GitHub Actions workflow, Helm `values.yaml`, and `compose.yml` is YAML. Using `sed` on YAML risks breaking indentation and corrupting the file.',
              '**`yq`** uses `jq`-style syntax for YAML—letting you read values, convert YAML <-> JSON (`-o=json`), or update an image tag in-place (`-i`) inside CI scripts without touching formatting.',
            ],
            codeBlocks: [
              {
                title: 'Read & Update YAML In-Place With `yq`',
                language: 'bash',
                code: `# 1. Read the current image tag from values.yaml
yq '.image.tag' values.yaml

# 2. Update the image tag in-place (-i) inside a CI/CD script
TAG="v1.9.4" yq -i '.image.tag = strenv(TAG)' values.yaml

# 3. Convert a Kubernetes YAML manifest to JSON
yq -o=json deployment.yaml | jq '.spec.replicas'`,
                explanation:
                  'Using `strenv(TAG)` with `yq -i` safely injects environment variables as YAML strings—even if the tag contains dots, hyphens, or colons.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Remember `-r` in Bash Loops With `jq`',
              text: 'Without `-r`, `jq` outputs quoted JSON strings (`"pod-1"`). If you pass `"pod-1"` (with literal quotes!) to `kubectl delete pod`, the command fails with `pods "\\"pod-1\\"" not found`!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'When should I use `jq` instead of `grep`/`awk`?',
            a: 'Use `grep`/`awk` for plain line-oriented logs and CSVs. Whenever the input is **JSON or YAML** (AWS CLI, `kubectl -o json`, GitHub API, Terraform plan JSON), always use `jq` or `yq` so nested keys and multi-line objects never break your script.',
          },
        ],
        exercise: {
          prompt:
            'You run `POD=$(kubectl get pods -o json | jq \'.items[0].metadata.name\')`, and `kubectl logs $POD` fails because `$POD` contains literal double quotes (`"api-7d9f"`). Which flag fixes this?',
          options: [
            'jq -r (raw output)',
            'jq -c (compact output)',
            'jq -s (slurp)',
            'jq --sort-keys',
          ],
          answer: 'jq -r (raw output)',
          explanation:
            '`jq -r` outputs raw unquoted strings so Bash variables receive `api-7d9f` instead of `"api-7d9f"`.',
        },
        toolbox: [
          'Use `jq -r` whenever capturing string values into Bash variables to strip JSON quotes.',
          'Filter arrays with `.items[] | select(.field == "value")` and format tables with `@tsv`.',
          'Use `yq -i` with `strenv()` to update YAML files cleanly in CI instead of brittle `sed` edits.',
        ],
      },
    ],
  },
];

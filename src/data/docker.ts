import type { Chapter } from '../types/curriculum';

export const dockerChapters: Chapter[] = [
  {
    id: 'docker-mod1-basics',
    track: 'docker',
    numberLabel: 'Module 1 (Basics)',
    title: 'Containers vs. VMs & Your First Docker Commands',
    tagline: 'Solving "It works on my machine!" forever',
    summary:
      'Start from zero: understand why shipping containers inspired Docker, how Containers differ from Virtual Machines, Images vs. Containers, and every essential CLI command to run, inspect, and clean up containers.',
    topics: [
      {
        id: 'docker-what-and-why',
        title: 'Step 1: What Is Docker? (Containers vs. Virtual Machines)',
        subtitle: 'Plain-English intuition, architecture, and Images vs. Containers',
        readTimeMinutes: 7,
        storyHook:
          'You build a Python + SQL app on your laptop—it runs great! You deploy it to a teammate’s laptop or a cloud server and it crashes because Python is 3.9 instead of 3.12, or a system library is missing. Docker fixes this by packaging your code AND its exact environment together into one portable box.',
        sections: [
          {
            heading: 'Real-Life Analogy: Shipping Containers vs. Building Whole Houses',
            body: [
              '• **Virtual Machine (VM):** Like **building an entire separate house** for each app—every VM includes its own full Guest Operating System (gigabytes of Windows/Linux), virtual CPU, and virtual RAM. Heavy and slow to boot.',
              '• **Docker Container:** Like **apartments inside one building (or standardized shipping containers on one ship)**—all containers share the host machine’s Linux kernel, while each container keeps its own isolated app files, libraries, and ports. Starts in milliseconds and uses megabytes instead of gigabytes!',
            ],
            tablePreview: {
              title: 'Virtual Machines vs. Docker Containers',
              columns: ['Feature', 'Virtual Machine (VM)', 'Docker Container'],
              rows: [
                ['OS Overhead', 'Full Guest OS per VM (2–20 GB)', 'Shares Host OS Kernel (10–200 MB)'],
                ['Startup Time', '30–120 seconds', '< 1 second'],
                ['Isolation', 'Hardware-level hypervisor', 'Process & filesystem namespaces + cgroups'],
                ['Portability', 'Heavy VM disk images', 'Lightweight Image runs identically anywhere'],
              ],
            },
          },
          {
            heading: 'The 3 Core Docker Building Blocks: Image, Container & Registry',
            body: [
              '• **Docker Image:** A **read-only blueprint / recipe** (just like a Python `class`, or a frozen snapshot of OS + Python + your code).',
              '• **Docker Container:** A **live running instance** of an Image (just like an `object` created from a `class`!). You can spin up 10 containers from 1 image.',
              '• **Docker Registry (Docker Hub / AWS ECR):** An **online App Store / warehouse** where Images are stored, pulled (`docker pull`), and pushed (`docker push`).',
            ],
            callout: {
              type: 'anatomy',
              title: 'Class vs. Object Analogy',
              text: 'If you know Python OOP: **Image = Class** (blueprint), **Container = Object** (running instance). Deleting a container never deletes the Image!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—if Docker shares the Linux kernel, how does Docker Desktop work on Windows and macOS?',
            a: 'Docker Desktop silently runs a tiny, lightweight Linux VM in the background on Windows (via WSL 2) and macOS so your Linux containers run natively without you thinking about it!',
          },
        ],
        exercise: {
          prompt:
            'If a Docker Image is like a Python class (blueprint), what is a running Docker Container?',
          options: [
            'A live running instance (object) created from that Image',
            'A Git repository',
            'A full Guest OS hypervisor',
            'A DNS server',
          ],
          answer: 'A live running instance (object) created from that Image',
          explanation:
            'Images are read-only blueprints; containers are live, isolated instances launched from an image.',
        },
        toolbox: [
          'Containers share the host Linux kernel -> start in milliseconds and stay lightweight.',
          'Image = read-only blueprint; Container = live running instance; Registry = image store (Docker Hub, AWS ECR).',
        ],
      },
      {
        id: 'docker-essential-cli',
        title: 'Step 2: Essential Docker CLI Lifecycle (`run`, `ps`, `logs`, `exec`, `rm`)',
        subtitle: 'Every day-to-day command to launch, debug, and clean up containers',
        readTimeMinutes: 8,
        storyHook:
          'Time to touch the keyboard! Let’s run an Nginx web server in 1 second, map ports so your browser can reach it, peek at its logs, open a shell inside it, and clean up cleanly.',
        sections: [
          {
            heading: 'Running, Inspecting & Entering Containers',
            body: [
              '• **`docker run -d -p 8080:80 --name web nginx`**: Downloads `nginx` (if not cached), runs it in the background (**`-d`** detached), maps host port `8080` to container port `80` (**`-p 8080:80`**), and names it `web`.',
              '• **`docker ps` / `docker ps -a`**: Lists currently running containers (`-a` also shows stopped containers).',
              '• **`docker logs -f web`**: Streams stdout/stderr logs live (just like `tail -f`).',
              '• **`docker exec -it web bash`**: Opens an interactive terminal (`-it`) inside the running container so you can inspect files or test network calls!',
              '• **`docker stop web && docker rm web`**: Stops and deletes the container (`docker rmi nginx` removes the image).',
            ],
            codeBlocks: [
              {
                title: 'Complete Container Lifecycle Commands',
                language: 'bash',
                code: `# 1. Run Nginx in background, map laptop port 8080 -> container port 80
docker run -d -p 8080:80 --name my-web nginx:alpine

# 2. Check running containers and stream logs
docker ps
docker logs -f my-web

# 3. Open an interactive shell inside the running container
docker exec -it my-web sh

# 4. Stop, remove container, and clean up unused junk
docker stop my-web
docker rm my-web
docker system prune -f`,
                explanation:
                  'Notice `-p HOST_PORT:CONTAINER_PORT`! Left side (`8080`) is your laptop/server port; right side (`80`) is the port inside the container.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Check Port Mapping Order (`-p HOST:CONTAINER`)',
              text: '`-p 8080:80` means traffic hitting `localhost:8080` on your machine gets forwarded to port `80` inside the container. Reversing them (`80:8080`) is one of the top beginner bugs!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What does `-it` mean in `docker exec -it`?',
            a: '`-i` keeps **stdin** open (interactive) and `-t` allocates a pseudo-**TTY** terminal. Together, `-it` gives you a normal working shell prompt inside the container.',
          },
        ],
        exercise: {
          prompt:
            'Your Python Flask container listens on port `5000` internally, and you want to open it in your browser at `http://localhost:8000`. Which flag do you pass to `docker run`?',
          options: ['-p 5000:8000', '-p 8000:5000', '-d 8000:5000', '-it 8000'],
          answer: '-p 8000:5000',
          explanation:
            '`-p HOST:CONTAINER` maps host port `8000` on the left to container port `5000` on the right.',
        },
        toolbox: [
          '`docker run -d -p host:container --name app img` starts a container in background.',
          '`docker ps`, `docker logs -f`, and `docker exec -it` inspect and debug running containers.',
          '`docker stop`, `docker rm`, and `docker system prune` clean up stopped containers and unused layers.',
        ],
      },
    ],
  },
  {
    id: 'docker-mod2-dockerfile',
    track: 'docker',
    numberLabel: 'Module 2 (Building)',
    title: 'Mastering Dockerfiles & Layer Caching',
    tagline: 'Writing fast, clean, repeatable blueprints for Python & Node apps',
    summary:
      'Learn every Dockerfile instruction (FROM, WORKDIR, COPY, RUN, ENV, ARG, EXPOSE, CMD, ENTRYPOINT), .dockerignore, and how layer caching makes builds 10× faster.',
    topics: [
      {
        id: 'docker-dockerfile-instructions',
        title: 'Step 3: Every Dockerfile Instruction Explained (`FROM` to `CMD`)',
        subtitle: 'Building a custom Python Flask / Data Engineering image from scratch',
        readTimeMinutes: 9,
        storyHook:
          'Pulling `nginx` is nice, but you need to containerize *your own* Python app (`vsearch4web.py` or a Data ETL worker). A **`Dockerfile`** is just a plain text recipe telling Docker step by step how to assemble your image.',
        sections: [
          {
            heading: 'Anatomy of Every Key Dockerfile Instruction',
            body: [
              '• **`FROM python:3.12-slim`**: Always line 1—picks the base OS + runtime image (`-slim` is much smaller than full Debian).',
              '• **`WORKDIR /app`**: Sets the working directory inside the image (creates `/app` if missing, like `mkdir -p /app && cd /app`).',
              '• **`COPY requirements.txt .`**: Copies files from your laptop into the image. *(Prefer `COPY` over `ADD` unless you specifically need auto-tar extraction!)*',
              '• **`RUN pip install --no-cache-dir -r requirements.txt`**: Executes a command **at build time** and saves the result as a new image layer.',
              '• **`ENV PYTHONUNBUFFERED=1`**: Sets runtime environment variables available to the running container.',
              '• **`ARG APP_VERSION=1.0`**: Build-time-only variable (passed via `--build-arg`, NOT baked into runtime `ENV` unless copied).',
              '• **`EXPOSE 5000`**: Documents which port the app listens on (purely documentation—you still need `-p` when running!).',
              '• **`CMD ["gunicorn", "-b", "0.0.0.0:5000", "app:app"]`**: The default command executed **when the container starts**.',
            ],
            codeBlocks: [
              {
                title: 'Production-Ready Python Dockerfile + .dockerignore',
                language: 'text',
                code: `# Dockerfile
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# 1) Copy ONLY dependencies first (unlocks layer caching!)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 2) Copy application code last (changes most often)
COPY . .

EXPOSE 5000
CMD ["python", "app.py"]`,
                explanation:
                  'Also create a **`.dockerignore`** file containing `.git`, `__pycache__`, `node_modules`, `.venv`, and `.env` so secrets and gigabytes of local cache are NEVER copied into your image!',
              },
            ],
          },
          {
            heading: 'Layer Caching & `CMD` vs. `ENTRYPOINT`',
            body: [
              '**Why copy `requirements.txt` BEFORE `COPY . .`?** Docker caches each instruction as a layer. If you `COPY . .` first, editing one line in `app.py` invalidates the cache and forces `pip install` to re-run from scratch every build! Copying `requirements.txt` first means `pip install` is cached until dependencies actually change.',
              '**`CMD` vs. `ENTRYPOINT`:** `CMD` sets default arguments that can be easily overridden at `docker run myimg python test.py`. `ENTRYPOINT` locks the main executable (e.g., `ENTRYPOINT ["python"]`), and any `CMD` or CLI arguments get appended to it!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Use JSON Exec Form `["python", "app.py"]`',
              text: 'Write `CMD ["python", "app.py"]` (brackets) instead of `CMD python app.py`. Exec form runs Python as PID 1 directly so `docker stop` (`SIGTERM`) shuts your app down cleanly instead of hanging for 10 seconds!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the difference between `RUN` and `CMD`?',
            a: '`RUN` executes **once during `docker build`** to install packages and bake them into the image. `CMD` executes **every time a container starts** (`docker run`).',
          },
        ],
        exercise: {
          prompt:
            'Why should `COPY requirements.txt .` and `RUN pip install ...` come BEFORE `COPY . .` in a Python Dockerfile?',
          options: [
            'So Docker caches the pip install layer and skips reinstalling packages when only app code changes',
            'Because Python refuses to start if requirements.txt is copied after app.py',
            'To expose port 5000 automatically',
            'Because COPY . . deletes requirements.txt',
          ],
          answer:
            'So Docker caches the pip install layer and skips reinstalling packages when only app code changes',
          explanation:
            'Docker invalidates all downstream cached layers whenever a layer changes—placing rarely changing dependency installs before frequently edited source code makes rebuilds blazing fast.',
        },
        toolbox: [
          'Order Dockerfile from least-changing (`FROM`, `requirements.txt`, `RUN pip install`) to most-changing (`COPY . .`).',
          'Use `.dockerignore` to exclude `.git`, `.env`, `node_modules`, and `.venv`.',
          'Use JSON exec form `CMD ["..."]` and understand `RUN` (build time) vs. `CMD` (start time).',
        ],
      },
      {
        id: 'docker-buildkit-multiarch',
        title: 'Docker BuildKit Cache Mounts, Build Secrets & Multi-Arch (`amd64`/`arm64`) Builds',
        subtitle: 'Speeding up CI builds 5×, keeping private tokens out of layers, and shipping for x86 + ARM',
        readTimeMinutes: 9,
        storyHook:
          'You edited one line in `requirements.txt` and now `pip install` downloads 400 MB of packages all over again. Worse, a teammate passed a private GitHub token with `--build-arg`, which permanently leaked into `docker history`! **BuildKit** fixes both—and lets one build command ship images for both Intel/AMD (`linux/amd64`) and AWS Graviton / Apple Silicon (`linux/arm64`).',
        sections: [
          {
            heading: '1. BuildKit Cache Mounts (`--mount=type=cache`)',
            body: [
              'Normal Docker layer caching is all-or-nothing: if `requirements.txt` or `package-lock.json` changes by one byte, the entire `RUN pip install` or `npm ci` layer re-downloads every package from the internet.',
              'With **BuildKit** (`# syntax=docker/dockerfile:1`), **`--mount=type=cache`** attaches a persistent package cache folder during `RUN` that survives across builds—without bloating the final image!',
            ],
            codeBlocks: [
              {
                title: 'Fast BuildKit Dockerfile With Cache Mount + Secret Mount',
                language: 'text',
                code: `# syntax=docker/dockerfile:1
FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .

# Persist pip's download cache across builds without baking it into the image
RUN --mount=type=cache,target=/root/.cache/pip \\
    pip install -r requirements.txt

# Pass a private PyPI or NPM token at build time WITHOUT leaking it to image history!
RUN --mount=type=secret,id=pip_token \\
    PIP_EXTRA_INDEX_URL="https://token:\$(cat /run/secrets/pip_token)@pypi.internal/simple" \\
    pip install my-private-sdk

COPY . .
CMD ["python", "app.py"]`,
                explanation:
                  'Notice how `--mount=type=secret,id=pip_token` mounts the secret only into `/run/secrets/pip_token` for that single `RUN` step—it is never written to any image layer!',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Use `ARG` or `ENV` for Build-Time Secrets',
              text: 'Anyone who runs `docker history my-image` can read `--build-arg` values in plaintext! Always use `RUN --mount=type=secret,id=...` paired with `docker build --secret id=pip_token,src=.pip_token .`.',
            },
          },
          {
            heading: '2. Multi-Architecture Builds (`buildx` for `amd64` + `arm64`)',
            body: [
              'Modern teams develop on Apple Silicon Macs (`arm64`) and deploy to either x86_64 servers (`amd64`) or cheaper, faster **AWS Graviton (`arm64`)** nodes.',
              '**`docker buildx`** creates a multi-arch manifest list under a single tag so `docker pull` automatically downloads the right CPU architecture for whichever machine runs it.',
            ],
            codeBlocks: [
              {
                title: 'Create a Buildx Builder & Push a Multi-Arch Image',
                language: 'bash',
                code: `# 1. Create and bootstrap a multi-platform builder once
docker buildx create --name multiarch --use --bootstrap

# 2. Build & push both amd64 and arm64 under one tag (requires --push for multi-arch!)
docker buildx build \\
  --platform linux/amd64,linux/arm64 \\
  --secret id=pip_token,src=./.pip_token \\
  -t 123456789012.dkr.ecr.us-east-1.amazonaws.com/cloudops-api:v2.0.0 \\
  --push .`,
                explanation:
                  'Multi-architecture manifests cannot sit inside the local single-arch Docker daemon easily, so `--push` sends both platform images and the combined manifest index directly to your registry.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Does `--mount=type=cache` make my final Docker image larger?',
            a: 'No! The cache directory is mounted temporarily *only while that `RUN` command executes*, so your final image stays completely lean while future builds reuse downloaded wheels/packages.',
          },
        ],
        exercise: {
          prompt:
            'You need a private NPM/PyPI auth token during `docker build`, and you want zero trace of it in `docker history`. Which feature should you use?',
          options: [
            'ARG NPM_TOKEN=... inside the Dockerfile',
            'RUN --mount=type=secret,id=npm_token with docker build --secret',
            'ENV NPM_TOKEN=... followed by RUN unset NPM_TOKEN',
            'COPY .env . before running npm install',
          ],
          answer: 'RUN --mount=type=secret,id=npm_token with docker build --secret',
          explanation:
            '`--mount=type=secret` exposes the credential only inside `/run/secrets/` for that single `RUN` instruction and never persists it in any image layer.',
        },
        toolbox: [
          'Use `# syntax=docker/dockerfile:1` + `RUN --mount=type=cache,target=/root/.cache/pip` for fast rebuilds.',
          'Use `RUN --mount=type=secret,id=...` instead of `ARG`/`ENV` for build-time credentials.',
          'Use `docker buildx build --platform linux/amd64,linux/arm64 --push` to support both x86 and ARM Graviton nodes.',
        ],
      },
    ],
  },
  {
    id: 'docker-mod3-storage-net',
    track: 'docker',
    numberLabel: 'Module 3 (Data & Networking)',
    title: 'Volumes, Bind Mounts & Container Networking',
    tagline: 'Saving database data permanently and letting containers talk by name',
    summary:
      'Understand why containers lose data by default, when to use Named Volumes vs. Bind Mounts, and how custom Docker bridge networks give containers automatic DNS discovery.',
    topics: [
      {
        id: 'docker-volumes-and-networks',
        title: 'Step 4: Persistent Volumes, Bind Mounts & Custom Bridge Networks',
        subtitle: 'Never lose database data when a container restarts—and connect services cleanly',
        readTimeMinutes: 8,
        storyHook:
          'You spin up a MySQL container, insert 1,000 rows, then run `docker rm mysql` to upgrade to a newer version. Boom—all 1,000 rows are gone! Why? Because a container’s internal writable layer dies with the container.',
        sections: [
          {
            heading: '3 Ways to Store Data in Docker',
            body: [
              '• **Named Volumes (`-v pgdata:/var/lib/postgresql/data`):** Managed by Docker on the host disk; survives container deletes and upgrades. **Use for databases in production/local dev!**',
              '• **Bind Mounts (`-v $(pwd):/app`):** Maps an exact folder on your laptop directly into the container. **Use during local development** so code edits reload live without rebuilding the image!',
              '• **`tmpfs` Mounts:** Stored strictly in host RAM (disappears on stop)—great for temporary secrets or ultra-fast scratch files.',
            ],
            tablePreview: {
              title: 'Named Volumes vs. Bind Mounts',
              columns: ['Feature', 'Named Volume', 'Bind Mount'],
              rows: [
                ['Syntax', '-v mydata:/var/lib/mysql', '-v ./src:/app/src'],
                ['Managed By', 'Docker Engine', 'Your exact host folder path'],
                ['Best For', 'Databases (Postgres, MySQL, Redis)', 'Live code hot-reloading in development'],
              ],
            },
          },
          {
            heading: 'Docker Networking & Automatic Container DNS',
            body: [
              'Containers on the default `bridge` network can only talk by raw IP addresses (which change every restart!).',
              'When you create a **user-defined bridge network** (`docker network create cloudops-net`), Docker gives you **built-in DNS resolution**: your Flask container can connect to `host="db"` (the container’s name!) instead of guessing `172.17.0.3`!',
            ],
            codeBlocks: [
              {
                title: 'Creating a Network & Running Persistent Postgres + App',
                language: 'bash',
                code: `# 1. Create a custom bridge network and named volume
docker network create cloudops-net
docker volume create pgdata

# 2. Start PostgreSQL attached to network + persistent volume
docker run -d --name db \
  --network cloudops-net \
  -v pgdata:/var/lib/postgresql/data \
  -e POSTGRES_PASSWORD=secret \
  postgres:16-alpine

# 3. Start Python app on the same network (connects to DB_HOST=db!)
docker run -d --name api \
  --network cloudops-net \
  -p 5000:5000 \
  -e DB_HOST=db \
  my-python-api:1.0`,
                explanation:
                  'Because `db` and `api` share `cloudops-net`, the Python app resolves `db` automatically via Docker’s internal DNS—and `pgdata` keeps database rows safe even if `db` is replaced!',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'If I run `docker compose down`, does it delete my Named Volume?',
            a: 'No! `docker compose down` stops and removes containers & networks, while **keeping Named Volumes intact**. You only wipe volumes if you explicitly pass `-v` (`docker compose down -v`).',
          },
        ],
        exercise: {
          prompt:
            'You want your local code edits on `./src` to appear inside your dev container immediately, while keeping your PostgreSQL database files safe across container recreates. Which pairing is right?',
          options: [
            'Bind Mount for ./src, Named Volume for PostgreSQL data',
            'Named Volume for ./src, tmpfs for PostgreSQL data',
            'Bind Mount for both with no network',
            'No volumes—store everything inside the container layer',
          ],
          answer: 'Bind Mount for ./src, Named Volume for PostgreSQL data',
          explanation:
            'Bind mounts map your live host `./src` folder for instant hot-reload; Named Volumes persist database storage safely.',
        },
        toolbox: [
          'Named Volumes persist database state; Bind Mounts sync live host dev code.',
          'User-defined bridge networks enable container-to-container DNS by service/container name.',
        ],
      },
    ],
  },
  {
    id: 'docker-mod4-compose',
    track: 'docker',
    numberLabel: 'Module 4 (Multi-Container)',
    title: 'Docker Compose: Orchestrating Full-Stack Apps',
    tagline: 'Launching API + Database + Cache with a single `compose.yml` file',
    summary:
      'Replace long docker run commands with declarative compose.yml: services, healthchecks, depends_on service_healthy, .env secrets, and compose lifecycle commands.',
    topics: [
      {
        id: 'docker-compose-fullstack',
        title: 'Step 5: Multi-Container Stacks With `compose.yml` & Healthchecks',
        subtitle: 'Running Python Flask + PostgreSQL + Redis in one command',
        readTimeMinutes: 8,
        storyHook:
          'Typing three huge `docker run` commands with `--network`, `-v`, `-e`, and `-p` flags every morning gets old fast. **Docker Compose** lets you describe your entire multi-container stack in one clean `compose.yml` file and launch everything with `docker compose up -d`.',
        sections: [
          {
            heading: 'Production-Style `compose.yml` With Healthchecks',
            body: [
              'A common pitfall: `depends_on: [db]` only waits until the database container *starts*, NOT until Postgres is actually ready to accept SQL connections! Pairing `healthcheck` with `condition: service_healthy` solves that race condition cleanly.',
              'Compose automatically creates a shared bridge network for all services in the file, so `api` reaches Postgres at host `db` and Redis at host `cache`.',
            ],
            codeBlocks: [
              {
                title: 'compose.yml (Flask API + PostgreSQL + Redis)',
                language: 'text',
                code: `services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: \${DB_USER:-cloudops}
      POSTGRES_PASSWORD: \${DB_PASS:-secret}
      POSTGRES_DB: \${DB_NAME:-appdb}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U cloudops -d appdb"]
      interval: 5s
      timeout: 3s
      retries: 5

  cache:
    image: redis:7-alpine

  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      DATABASE_URL: postgresql://cloudops:secret@db:5432/appdb
      REDIS_HOST: cache
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:`,
                explanation:
                  'Run `docker compose up -d --build` to build and start all 3 services, `docker compose logs -f api` to watch API logs, and `docker compose down` to tear down containers while preserving `pgdata`.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I use `docker-compose` (with a hyphen) or `docker compose` (with a space)?',
            a: 'Use **`docker compose`** (Compose V2, built directly into the modern Docker CLI). The old Python `docker-compose` v1 binary is deprecated.',
          },
        ],
        exercise: {
          prompt:
            'Why does `depends_on` alone sometimes still cause a Python API container to crash with "Connection refused" against a Postgres container?',
          options: [
            'depends_on only waits for container startup, not database readiness—use healthcheck + condition: service_healthy',
            'depends_on deletes the database volume on startup',
            'Postgres cannot run inside Docker Compose',
            'Compose networks block port 5432 by default',
          ],
          answer:
            'depends_on only waits for container startup, not database readiness—use healthcheck + condition: service_healthy',
          explanation:
            'A container process starts before Postgres finishes initializing disks and listening on port `5432`; `service_healthy` waits for `pg_isready` to pass.',
        },
        toolbox: [
          '`compose.yml` declaratively defines services, networks, volumes, and ports.',
          'Always pair `healthcheck` with `depends_on: condition: service_healthy` for databases.',
          '`docker compose up -d --build`, `logs -f`, `ps`, `down` manage the whole stack.',
        ],
      },
      {
        id: 'docker-compose-profiles-secrets',
        title: 'Docker Compose Profiles, Watch Mode & Production Secrets',
        subtitle: 'Running optional tools on demand, hot-reloading code, and keeping passwords out of `.env`',
        readTimeMinutes: 8,
        storyHook:
          'Your `compose.yml` has grown: it runs your API, Postgres, Redis, plus heavy tools like pgAdmin and Prometheus that only some developers need. Meanwhile, every code edit forces a slow rebuild, and someone just committed `.env` with a database password to Git. Compose Profiles, `develop.watch`, and Docker Secrets solve all three in minutes.',
        sections: [
          {
            heading: '1. Compose Profiles: Start Heavy Services Only When Needed',
            body: [
              'By adding `profiles: ["debug"]` or `profiles: ["monitoring"]` to a service in `compose.yml`, **`docker compose up` skips it by default**—saving RAM and startup time.',
              'Whenever you actually want pgAdmin or Prometheus running, pass `--profile debug` on the CLI.',
            ],
            codeBlocks: [
              {
                title: 'compose.yml With Profiles, Watch Mode & Secrets',
                language: 'text',
                code: `services:
  api:
    build: .
    ports: ["8000:8000"]
    secrets:
      - db_password
    environment:
      DB_PASSWORD_FILE: /run/secrets/db_password
    develop:
      watch:
        - action: sync
          path: ./src
          target: /app/src
        - action: rebuild
          path: ./requirements.txt

  pgadmin:
    image: dpage/pgadmin4
    profiles: ["debug"]
    ports: ["5050:80"]

secrets:
  db_password:
    file: ./secrets/db_password.txt`,
                explanation:
                  'Notice `secrets:` mounts `db_password.txt` as a read-only in-memory file at `/run/secrets/db_password` inside `api`—never baked into the image or printed by `docker inspect` env vars!',
              },
            ],
          },
          {
            heading: '2. Compose Watch Mode (`docker compose watch`) & Secrets',
            body: [
              '**`docker compose watch`** replaces fragile bind-mount hacks: `action: sync` copies changed Python/JS files straight into the running container, while `action: rebuild` automatically rebuilds the image only when `requirements.txt` or `package.json` changes.',
              'For credentials, avoid putting production passwords in plain `environment:` blocks (which anyone with `docker inspect` can read). Use file-based **`secrets:`** mounted at `/run/secrets/<name>` and teach your app to read `*_FILE` paths.',
            ],
            codeBlocks: [
              {
                title: 'Everyday Commands for Profiles & Watch Mode',
                language: 'bash',
                code: `# Start only core services (api + db), skipping pgadmin
docker compose up -d

# Start core services PLUS the debug profile (includes pgadmin)
docker compose --profile debug up -d

# Start and auto-sync ./src changes or rebuild on dependency edits
docker compose watch`,
                explanation:
                  'You can combine multiple profiles (`--profile debug --profile monitoring`) when troubleshooting locally without slowing down normal daily runs.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Gitignore `./secrets/` and `.env`',
              text: 'Add `secrets/` and `.env` to `.gitignore` on day one, and commit a safe `.env.example` with placeholder keys so teammates know which variables to set.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why is `/run/secrets/db_password` safer than `ENV DB_PASSWORD=...` or `environment:`?',
            a: 'Environment variables are visible in `docker inspect`, crash dumps, and child-process listings. Docker Secrets mount as a temporary in-memory file (`tmpfs`) readable only by the container process and never saved to image layers.',
          },
        ],
        exercise: {
          prompt:
            'You added a `prometheus` service with `profiles: ["observability"]` in `compose.yml`. What happens when you run `docker compose up -d` without flags?',
          options: [
            'Prometheus is skipped; it only starts when you pass `--profile observability`',
            'Prometheus starts anyway and crashes',
            'Docker deletes the prometheus image',
            'All services in compose.yml are skipped',
          ],
          answer: 'Prometheus is skipped; it only starts when you pass `--profile observability`',
          explanation:
            'Services assigned to one or more `profiles` are excluded from default `docker compose up` unless at least one matching `--profile` flag is provided.',
        },
        toolbox: [
          'Use `profiles: ["debug"]` to keep optional UIs/monitoring tools out of default `docker compose up`.',
          'Use `develop.watch` (`sync` vs `rebuild`) with `docker compose watch` for fast local iteration.',
          'Mount sensitive credentials via `secrets:` at `/run/secrets/<name>` instead of plain env vars.',
        ],
      },
    ],
  },
  {
    id: 'docker-mod5-advanced',
    track: 'docker',
    numberLabel: 'Module 5 (Advanced)',
    title: 'Multi-Stage Builds, Security & Cloud Deployment',
    tagline: 'Shrinking images 10×, locking down root, and shipping to AWS ECR / ECS',
    summary:
      'Master advanced production Docker skills: Multi-Stage Builds, non-root USER security, HEALTHCHECK, resource limits, vulnerability scanning, and pushing to AWS ECR / Cloud Run / Kubernetes.',
    topics: [
      {
        id: 'docker-multistage-security',
        title: 'Step 6: Multi-Stage Builds, Non-Root Security & Production Hardening',
        subtitle: 'Turning a 950 MB dev image into a fast, secure 60 MB production image',
        readTimeMinutes: 9,
        storyHook:
          'Your app image works—but it weighs 950 MB because it contains `gcc`, build headers, and `npm` dev dependencies, AND it runs as `root`! In production CloudOps, giant root images are slow to scale and risky if compromised. Let’s harden it like a senior engineer.',
        sections: [
          {
            heading: '1. Multi-Stage Builds: Leave Build Tools Behind',
            body: [
              '**Real-life analogy:** When building a house, you use scaffolding, cement mixers, and saws—but you **remove the scaffolding** before the family moves in! **Multi-stage builds** use one heavy `FROM ... AS builder` stage to compile wheels/assets, then copy *only* the finished artifacts into a tiny clean final stage.',
            ],
            codeBlocks: [
              {
                title: 'Multi-Stage Production Python Dockerfile (With Non-Root User & Healthcheck)',
                language: 'text',
                code: `# ---- Stage 1: Builder (has gcc/build tools) ----
FROM python:3.12 AS builder
WORKDIR /build
COPY requirements.txt .
RUN pip wheel --no-cache-dir --wheel-dir /wheels -r requirements.txt

# ---- Stage 2: Tiny Production Runtime ----
FROM python:3.12-slim

# Create non-root user for security
RUN useradd --create-home --shell /bin/bash appuser
WORKDIR /app

# Copy ONLY pre-built wheels from builder stage (no gcc in prod!)
COPY --from=builder /wheels /wheels
RUN pip install --no-cache-dir /wheels/* && rm -rf /wheels

COPY --chown=appuser:appuser . .
USER appuser

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health')" || exit 1

CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:8000", "app:app"]`,
                explanation:
                  'Notice how `COPY --from=builder` drops build compilers completely, `USER appuser` prevents root privilege escalation, and `HEALTHCHECK` lets orchestrators auto-restart frozen workers!',
              },
            ],
          },
          {
            heading: '2. Production Hardening Checklist',
            body: [
              '• **Pin specific versions (`python:3.12.7-slim`)**: Never deploy `:latest` in production—an upstream update can break your build silently.',
              '• **Run as non-root (`USER appuser`)**: Even if an attacker exploits a web bug, they cannot install system tools or overwrite root-owned binaries.',
              '• **Scan for CVEs (`docker scout cves myimg` or `trivy image myimg`)**: Catch vulnerable OS/library packages before pushing.',
              '• **Enforce Resource Limits (`--memory=512m --cpus=1.0`)**: Stops one runaway Python memory leak from crashing the entire host server.',
              '• **Never Bake Secrets (`ENV API_KEY=...`) into Images**: Pass secrets at runtime via environment variables, AWS Secrets Manager, or Kubernetes Secrets.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I use `alpine` (`python:3.12-alpine`) for Python data science images?',
            a: 'Usually **prefer `-slim` (`python:3.12-slim`) over `alpine`** for Python! Alpine uses `musl` libc instead of `glibc`, which often forces `numpy`, `pandas`, or `cryptography` to compile slowly from source instead of using fast pre-built `manylinux` wheels.',
          },
        ],
        exercise: {
          prompt:
            'Why do production Dockerfiles use a Multi-Stage Build (`FROM ... AS builder` followed by `COPY --from=builder`)?',
          options: [
            'To keep compilers/build tools out of the final runtime image, shrinking image size and attack surface',
            'Because Docker only allows two RUN instructions per stage',
            'To automatically push images to AWS ECR without logging in',
            'To disable container networking',
          ],
          answer:
            'To keep compilers/build tools out of the final runtime image, shrinking image size and attack surface',
          explanation:
            'Multi-stage builds discard heavy build-time toolchains and ship only the minimal runtime artifacts into the final image.',
        },
        toolbox: [
          'Multi-stage builds (`AS builder` + `COPY --from=builder`) drastically cut image size & CVEs.',
          'Always run containers as a non-root `USER`, pin image tags, and add `HEALTHCHECK`.',
          'For Python/Data stacks, prefer `-slim` over `-alpine` for fast `manylinux` wheel support.',
        ],
      },
      {
        id: 'docker-cloud-ecr-ecs-k8s',
        title: 'Step 7: Tagging, Pushing to Registries & Running in the Cloud',
        subtitle: 'From local `docker build` to Docker Hub, AWS ECR, ECS Fargate & Kubernetes',
        readTimeMinutes: 7,
        storyHook:
          'Your hardened production image runs cleanly on your laptop. Now let’s ship it to a cloud container registry (AWS ECR or Docker Hub) so AWS ECS Fargate, Cloud Run, Render, or Kubernetes can pull and scale it across multiple Availability Zones!',
        sections: [
          {
            heading: 'Tagging & Pushing to AWS ECR / Docker Hub',
            body: [
              'Every registry image name follows `<registry>/<repository>:<tag>` (for example, `123456789012.dkr.ecr.us-east-1.amazonaws.com/cloudops-api:v1.4.2`).',
              'Tagging with the **Git commit SHA** or semantic version (`v1.4.2`) lets you roll back to a known-good build in seconds!',
            ],
            codeBlocks: [
              {
                title: 'Authenticate, Build, Tag & Push to AWS ECR',
                language: 'bash',
                code: `# 1. Log Docker in to your private AWS ECR registry
aws ecr get-login-password --region us-east-1 | \\
  docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com

# 2. Build for linux/amd64 (important if developing on Apple Silicon M1/M2/M3!)
docker buildx build --platform linux/amd64 -t cloudops-api:v1.4.2 .

# 3. Tag with ECR URI and push
docker tag cloudops-api:v1.4.2 123456789012.dkr.ecr.us-east-1.amazonaws.com/cloudops-api:v1.4.2
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/cloudops-api:v1.4.2`,
                explanation:
                  'Once pushed to ECR, **AWS ECS Fargate** (serverless containers), **AWS Lambda Container Images**, or **Amazon EKS (Kubernetes)** can pull and auto-scale your container across Availability Zones!',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Architecture Tip: Build Once, Run Everywhere',
              text: 'In CI/CD (GitHub Actions), you build and test the Docker image **once**, push it with a Git SHA tag to ECR, and promote that exact same immutable image from Staging to Production!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why did my container fail with `exec format error` when deployed to AWS EC2/ECS from an M1/M2/M3 Mac?',
            a: 'Apple Silicon Macs build `linux/arm64` images by default, while most cloud servers run `linux/amd64` (x86_64). Building with `docker buildx build --platform linux/amd64` fixes this immediately!',
          },
        ],
        exercise: {
          prompt:
            'You built a Docker image on an ARM64 Mac and got `exec format error` on an x86_64 AWS ECS task. Which build command fixes it?',
          options: [
            'docker buildx build --platform linux/amd64 -t my-app:v1 .',
            'docker system prune -a',
            'docker exec -it my-app bash',
            'docker volume create amd64',
          ],
          answer: 'docker buildx build --platform linux/amd64 -t my-app:v1 .',
          explanation:
            '`--platform linux/amd64` cross-builds the image for standard x86_64 cloud servers.',
        },
        toolbox: [
          'Tag images with semantic versions or Git SHAs (never rely on `:latest` in production).',
          'Use `docker buildx build --platform linux/amd64` when shipping from ARM Macs to x86 cloud nodes.',
          'Push immutable images to AWS ECR / Docker Hub and deploy to ECS Fargate, Cloud Run, or Kubernetes.',
        ],
      },
      {
        id: 'docker-debug-oom-logs',
        title: 'Debugging Containers: `docker inspect`, `stats`, Exit Codes (`137`/`143`) & Log Drivers',
        subtitle: 'Finding out why a container died at 3 AM and stopping logs from filling your disk',
        readTimeMinutes: 8,
        storyHook:
          'Your API container vanished overnight. `docker ps` shows nothing, and `docker ps -a` says `Exited (137) 3 hours ago`. Was it a Python crash, a `docker stop`, or did the Linux kernel shoot it for eating too much RAM? Here is your exact 4-command forensic playbook.',
        sections: [
          {
            heading: '1. Decoding Exit Codes (`0`, `1`, `137`, `143`) & `docker inspect`',
            body: [
              'Every stopped container leaves behind an **Exit Code** and an **`OOMKilled`** flag inside `docker inspect`. Checking those two fields immediately tells you *who* stopped the container.',
            ],
            tablePreview: {
              title: 'Common Container Exit Codes',
              columns: ['Exit Code', 'Signal / Meaning', 'What Actually Happened'],
              rows: [
                ['0', 'Clean exit', 'Main process finished normally (or was stopped cleanly).'],
                ['1', 'App error', 'Unhandled exception, missing env var, or bad config file.'],
                ['137', 'SIGKILL (128 + 9)', 'Force-killed! Usually OOMKilled (out of memory) or `docker kill`.'],
                ['143', 'SIGTERM (128 + 15)', 'Graceful shutdown requested (`docker stop` or orchestrator scale-down).'],
              ],
            },
            codeBlocks: [
              {
                title: 'Forensic Triage With `inspect`, `logs` & `stats`',
                language: 'bash',
                code: `# 1. Check exit code, OOMKilled status, and restart count
docker inspect --format '{{.State.ExitCode}} OOM={{.State.OOMKilled}} Error={{.State.Error}}' my-api

# 2. Read the last 100 log lines with timestamps before the crash
docker logs --tail 100 --timestamps my-api

# 3. Watch live CPU, RAM, and Network I/O across running containers
docker stats --no-stream

# 4. Run a temporary debug shell sharing the container's network if it lacks curl/ps
docker run --rm -it --network container:my-api nicolaka/netshoot`,
                explanation:
                  'Using `docker inspect --format` extracts the exact `OOMKilled` boolean in one line instead of scrolling through 300 lines of JSON.',
              },
            ],
          },
          {
            heading: '2. Preventing Disk-Full Outages With Log Drivers & Rotation',
            body: [
              'By default, Docker’s `json-file` log driver writes stdout/stderr to disk **forever with no size limit**. A noisy app logging stack traces in a loop can fill a 50 GB server disk and take down every container on the host!',
              'Always configure **`max-size`** and **`max-file`** in `/etc/docker/daemon.json` or per-container `--log-opt` (or ship straight to CloudWatch / Fluentd).',
            ],
            codeBlocks: [
              {
                title: 'Global Log Rotation in `/etc/docker/daemon.json`',
                language: 'text',
                code: `{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "25m",
    "max-file": "4"
  }
}`,
                explanation:
                  'Each container keeps at most 4 rotated log files of 25 MB each (100 MB cap per container), preventing runaway disk exhaustion.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why `137` Almost Always Means Memory Limits',
              text: '128 + 9 = 137 (`SIGKILL`). If `OOMKilled=true`, either fix the memory leak in your code or raise `--memory` / `resources.limits.memory`—restarting the container without fixing memory will just loop!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'My container uses a distroless/slim image with no `bash` or `curl`. How do I debug its network?',
            a: 'Attach a sidecar debug container to its network namespace: `docker run --rm -it --network container:<name> nicolaka/netshoot`! You get `curl`, `dig`, `tcpdump`, and `ss` without bloating your production image.',
          },
        ],
        exercise: {
          prompt:
            'A production container restarted overnight with `Exit Code 137` and `docker inspect` shows `OOMKilled: true`. What happened?',
          options: [
            'The container exceeded its memory limit and the Linux kernel killed it with SIGKILL',
            'The container finished its batch job successfully',
            'Docker could not pull the image from ECR',
            'The container received a graceful SIGTERM from docker stop',
          ],
          answer: 'The container exceeded its memory limit and the Linux kernel killed it with SIGKILL',
          explanation:
            'Exit code 137 (`128 + SIGKILL(9)`) combined with `OOMKilled: true` proves the container hit its cgroup memory limit.',
        },
        toolbox: [
          'Check `docker inspect --format "{{.State.ExitCode}} {{.State.OOMKilled}}"` first on crashed containers.',
          'Exit `137` = `SIGKILL` (often OOM); Exit `143` = graceful `SIGTERM` (`docker stop`).',
          'Set `max-size` and `max-file` log rotation in `daemon.json` so logs never fill the host disk.',
        ],
      },
      {
        id: 'docker-rootless-distroless',
        title: 'Distroless Images, Rootless Docker & Supply Chain Signing (Cosign)',
        subtitle: 'Shipping shell-less minimal containers, dropping root daemon privileges, and verifying image signatures',
        readTimeMinutes: 9,
        storyHook:
          'A security audit flags your production container: *"Why does your API image contain `bash`, `curl`, `apt`, and 47 OS CVEs—and how do we know the image in ECR actually came from your CI pipeline?"* Distroless images, Rootless Docker, and Cosign signatures lock down both the container and the supply chain.',
        sections: [
          {
            heading: '1. Distroless Images: Zero Shell, Near-Zero Attack Surface',
            body: [
              'Even `-slim` images still ship `bash`, `sh`, `apt`, and GNU utilities. If an attacker exploits a bug in your app, they can spawn `/bin/sh` and download malware.',
              '**Google Distroless** images (`gcr.io/distroless/python3-debian12` or `gcr.io/distroless/static-debian12` for Go/Rust) contain **only your language runtime and CA certificates—no shell, no package manager, no `curl`**. You build in stage 1 (`python:3.12-slim`) and copy the virtualenv/binary into Distroless in stage 2.',
            ],
            codeBlocks: [
              {
                title: 'Multi-Stage Dockerfile Into a Distroless Runtime',
                language: 'text',
                code: `# Stage 1: Build dependencies in a full slim image
FROM python:3.12-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

# Stage 2: Copy ONLY installed packages + app into Distroless (nonroot!)
FROM gcr.io/distroless/python3-debian12:nonroot
WORKDIR /app
COPY --from=builder /install /usr/local
COPY app.py .
EXPOSE 8000
CMD ["app.py"]`,
                explanation:
                  '`:nonroot` runs as UID `65532` with no shell at all. If you ever need to debug it in production, attach an ephemeral sidecar (`docker run --network container:<id> nicolaka/netshoot` or `kubectl debug`).',
              },
            ],
          },
          {
            heading: '2. Rootless Docker & Supply Chain Signing With Cosign',
            body: [
              'Normally, the `dockerd` daemon runs as host `root`. **Rootless Docker** (`dockerd-rootless-setuptool.sh install`) runs both the daemon and containers inside an unprivileged user namespace—so even a container escape only lands as an unprivileged host user.',
              'Finally, **Sigstore Cosign** cryptographically signs your pushed image digest (`@sha256:...`) in CI so Kubernetes/ECS admission controllers (like Kyverno) can block any unsigned or tampered image.',
            ],
            codeBlocks: [
              {
                title: 'Sign & Verify an Image Digest With Cosign',
                language: 'bash',
                code: `# 1. Sign an immutable image digest (keyless OIDC in CI or with cosign.key)
cosign sign --key cosign.key 123456789012.dkr.ecr.us-east-1.amazonaws.com/api@sha256:9f86d0...

# 2. Verify signature before deploying to production
cosign verify --key cosign.pub 123456789012.dkr.ecr.us-east-1.amazonaws.com/api@sha256:9f86d0...

# 3. Generate an SBOM (Software Bill of Materials) with Docker Scout / Syft
docker sbom 123456789012.dkr.ecr.us-east-1.amazonaws.com/api:v1.4.2`,
                explanation:
                  'Always sign by **digest (`@sha256:...`)**, not by mutable tag (`:v1` or `:latest`), because tags can be overwritten in a registry.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'No Shell? No Problem!',
              text: 'Because Distroless has no `/bin/sh`, never write `CMD "python app.py"` (shell form). Always use JSON exec form (`CMD ["app.py"]`) so Docker launches the binary directly.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'If Distroless has no `bash` or `sh`, how do `HEALTHCHECK` or `docker exec` work?',
            a: '`docker exec -it my-app bash` will fail because there is no shell! For healthchecks, call a tiny compiled binary or Python one-liner via exec form, and for debugging use `docker logs`, `docker inspect`, or an attached `netshoot` sidecar container.',
          },
        ],
        exercise: {
          prompt:
            'Why should `cosign sign` target an image digest (`repo/app@sha256:...`) instead of a tag like `repo/app:latest`?',
          options: [
            'Tags are mutable pointers that can be overwritten, whereas a SHA256 digest uniquely identifies immutable image bytes',
            'Cosign cannot sign images stored in AWS ECR',
            'SHA256 digests automatically compress the image by 50%',
            'Tags are only supported in Rootless Docker',
          ],
          answer:
            'Tags are mutable pointers that can be overwritten, whereas a SHA256 digest uniquely identifies immutable image bytes',
          explanation:
            'Signing the immutable `@sha256:...` digest guarantees the exact layers verified by Cosign are the ones pulled at deploy time.',
        },
        toolbox: [
          'Use Distroless (`:nonroot`) as the final stage of multi-stage builds to eliminate shells and OS CVEs.',
          'Always use JSON exec form (`CMD ["app.py"]`) in Distroless because `/bin/sh` does not exist.',
          'Run Rootless Docker on shared dev/CI hosts and sign immutable `@sha256:` digests with `cosign`.',
        ],
      },
    ],
  },
];

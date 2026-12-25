# Docker Deployment Guide

This guide provides instructions for deploying the Acmevoice Dashboard using Docker Compose with separate production and development environments.

## Prerequisites

- Docker Engine (version 20.10 or higher)
- Docker Compose (version 2.0 or higher)

## Environment Setup

The application is configured to run two environments simultaneously:

- **Production**: Available on port 3000
- **Development**: Available on port 3001

## Deployment Steps

### 1. Build and Start Both Environments

To build and start both production and development containers:

```bash
docker-compose up -d
```

This command will:
- Build the Docker image from the Dockerfile
- Start two containers: `acmevoice-dashboard-prod` and `acmevoice-dashboard-dev`
- Map port 3000 to production and port 3001 to development
- Run containers in detached mode (background)

### 2. Start Specific Environment

To start only the production environment:

```bash
docker-compose up -d acmevoice-dashboard-prod
```

To start only the development environment:

```bash
docker-compose up -d acmevoice-dashboard-dev
```

### 3. View Container Logs

To view logs for both containers:

```bash
docker-compose logs -f
```

To view logs for a specific environment:

```bash
docker-compose logs -f acmevoice-dashboard-prod
docker-compose logs -f acmevoice-dashboard-dev
```

### 4. Stop Containers

To stop all containers:

```bash
docker-compose down
```

To stop a specific container:

```bash
docker-compose stop acmevoice-dashboard-prod
docker-compose stop acmevoice-dashboard-dev
```

### 5. Rebuild Containers

If you make changes to the code and need to rebuild:

```bash
docker-compose up -d --build
```

Or rebuild a specific service:

```bash
docker-compose up -d --build acmevoice-dashboard-prod
```

### 6. Remove Containers and Volumes

To completely remove containers, networks, and volumes:

```bash
docker-compose down -v
```

## Accessing the Application

Once deployed, access the application at:

- **Production**: http://localhost:3000
- **Development**: http://localhost:3001

## Container Management Commands

### Check Running Containers

```bash
docker-compose ps
```

### Execute Commands Inside Container

```bash
docker exec -it acmevoice-dashboard-prod sh
docker exec -it acmevoice-dashboard-dev sh
```

### View Resource Usage

```bash
docker stats acmevoice-dashboard-prod acmevoice-dashboard-dev
```

### Restart Containers

```bash
docker-compose restart
```

Or restart specific service:

```bash
docker-compose restart acmevoice-dashboard-prod
```

## Troubleshooting

### Port Already in Use

If ports 3000 or 3001 are already in use, you can modify the port mapping in `docker-compose.yml`:

```yaml
ports:
  - "3002:80"  # Change 3000 to any available port
```

### Container Won't Start

Check the logs for error messages:

```bash
docker-compose logs acmevoice-dashboard-prod
```

### Clear All Docker Resources

To free up space and start fresh:

```bash
docker-compose down -v
docker system prune -a
```

## Production Deployment Notes

For production deployment:

1. Ensure proper firewall rules are configured
2. Use a reverse proxy (nginx/Apache) for SSL/TLS termination
3. Configure proper environment variables
4. Set up monitoring and logging
5. Regular backups of any persistent data
6. Use Docker secrets for sensitive information

## Environment Variables

You can add environment variables in the `docker-compose.yml` file or use a `.env` file:

```yaml
environment:
  - NODE_ENV=production
  - VITE_SUPABASE_URL=${VITE_SUPABASE_URL}
  - VITE_SUPABASE_ANON_KEY=${VITE_SUPABASE_ANON_KEY}
```

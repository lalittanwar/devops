# DevOps Assignment

## Repository URL

`https://github.com/lalittanwar/devops_home_assignment`

## Docker Hub Image URL
`https://hub.docker.com/r/lalittanwar/product-api`

Image: 
`lalittanwar/product-api:v8`


## Service API URL

API endpoint to fetch records from the backend database:

`http://localhost:8080/products`

Access command:

```bash id="tbnmzx"
kubectl port-forward svc/product-api-service 8080:80 -n product
```

If local Ingress host resolution is configured, the API can also be accessed via:

`http://product.local/products`

## Project Overview

This project deploys a multi-tier application on Kubernetes with:

* **Product API** built using Node.js + Fastify
* **MySQL** database with persistent storage
* **Kubernetes Deployments, Services, ConfigMap, Secret, PVC, Ingress, and HPA**

## Kubernetes Resources

* Namespace: `product`
* API Deployment: `product-api` (4 replicas)
* MySQL Deployment: `mysql` (1 replica)
* Services: `product-api-service`, `mysql-service`
* ConfigMap: `app-config`
* Secret: `mysql-secret`
* PersistentVolumeClaim for MySQL
* Ingress for external API access
* HPA for API autoscaling

## Notes

* Database configuration is externalized using **ConfigMap**
* Database password is stored in **Kubernetes Secret**
* MySQL data persists across pod recreation using **PVC**
* API tier supports **rolling updates, self-healing, load balancing, and HPA**

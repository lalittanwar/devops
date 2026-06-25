# DevOps Assignment Documentation

## 1. Requirement Understanding

The objective of this assignment is to design, containerize, and deploy a multi-tier application on Kubernetes consisting of:

1. A **Service/API Tier** that exposes an external endpoint and retrieves data from a database.
2. A **Database Tier** that stores and persists application data.
3. Kubernetes resources to provide **scalability, resiliency, security, and maintainability**.

### Functional Requirements

* API retrieves records from the database.
* API is externally accessible.
* Database is accessible only within the Kubernetes cluster.
* Database data persists across pod restarts.
* Application supports rolling updates.
* Application demonstrates self-healing.
* Application demonstrates Horizontal Pod Autoscaling (HPA).

### Kubernetes Requirements

* Service/API Tier: **4 replicas**
* Database Tier: **1 replica**
* Configuration managed using **ConfigMap**
* Passwords managed using **Secret**
* Communication between tiers uses **Kubernetes Services**, not Pod IPs
* API exposed externally using **Ingress**

### FinOps Requirements

* Define CPU and memory requests and limits
* Optimize resources using observed metrics
* Identify Kubernetes cost optimization opportunities

---

## 2. Assumptions

1. **Minikube** is used for local Kubernetes deployment and testing.
2. **MySQL** is used as the database tier.
3. **Fastify (Node.js)** is used to implement the API tier.
4. A sample `products` table with test records is preloaded in MySQL.
5. **NGINX Ingress Controller** and **Metrics Server** are installed in the cluster.
6. **Docker Hub** is used as the image registry.
7. The setup is intended for **demonstration purposes**.

---

## 3. Solution Overview

### Architecture

```text
External User
   │
   ▼
Ingress (NGINX)
   │
   ▼
product-api-service (ClusterIP)
   │
   ▼
Product API Pods
   │
   ▼
mysql-service (ClusterIP)
   │
   ▼
MySQL Pod
   │
   ▼
Persistent Volume Claim (PVC)
```

### Service/API Tier

* Built using **Fastify + Node.js**
* Exposes `/products` API to fetch data from MySQL
* Uses **MySQL connection pooling**
* DB configuration is externalized via **ConfigMap**
* DB password is injected via **Secret**
* Runs with **4 replicas**
* Supports **rolling updates**, **self-healing**, and **HPA**

### Database Tier

* Built using **MySQL**
* Exposed internally using **ClusterIP Service**
* Accessible only inside the cluster
* Uses **PersistentVolumeClaim** for data persistence
* Automatically recreated if the pod is deleted

### Kubernetes Components Used

* Namespace
* Deployment
* Service
* ConfigMap
* Secret
* PersistentVolumeClaim
* Ingress
* HorizontalPodAutoscaler

---

## 4. Justification for the Resources Utilized

### Deployment

Deployments were used for API and DB workloads to provide:

* Declarative management
* Self-healing
* Replica management
* Rolling updates for the API tier

### Service

Services provide stable networking and service discovery.

Benefits:

* No dependency on Pod IPs
* Internal DNS resolution
* Load balancing across API replicas

### ConfigMap

ConfigMap externalizes:

* `DB_HOST`
* `DB_USER`
* `DB_NAME`

Benefits:

* Configuration is separated from application code
* No code change required for environment updates

### Secret

Secret is used for the database password.

Benefits:

* Sensitive data is separated from code and deployment configuration
* Credentials are injected securely as environment variables

### Persistent Volume Claim (PVC)

PVC is attached to the MySQL pod.

Benefits:

* Data survives pod recreation
* Fulfills persistence requirement for the database tier

### Ingress

Ingress is used to expose the API externally.

Benefits:

* Standard Kubernetes entry point
* Centralized routing
* External access without exposing the database

### Horizontal Pod Autoscaler (HPA)

HPA is configured on the API Deployment with:

* **minReplicas: 4**
* **maxReplicas: 10**
* **target CPU utilization: 50%**

Benefits:

* Automatically scales API pods during traffic spikes
* Improves resource efficiency
* Avoids over-provisioning during low traffic

---

## 5. Load Balancing

Load balancing for the API tier is handled by the Kubernetes Service `product-api-service`.

* The API Deployment runs multiple replicas of `product-api`.
* `product-api-service` is a **ClusterIP Service** that provides a stable internal endpoint.
* Requests sent to `http://product-api-service/products` are distributed across available API pods.

### Demonstration

Load balancing was verified by generating repeated requests from inside the cluster:

```sh
while true; do
  wget -q -O- http://product-api-service/products
  sleep 1
done
```

While this loop was running, API pod logs showed requests being served by different API pods, confirming that Kubernetes Service load balancing was working across replicas.

---

## 6. Parallel Load Generation for HPA and Load Balancing Validation

To simulate heavier traffic and generate parallel requests, an ApacheBench-based temporary pod was started inside the cluster:

kubectl run ab-loadgen -n product --image=httpd:alpine --rm -it --restart=Never -- \
  ab -n 100000 -c 50 http://product-api-service/products
Purpose of this command

This command was used to generate sustained concurrent load on the API service:

ab = ApacheBench load testing tool
-n 100000 = total 100,000 requests
-c 50 = 50 concurrent requests in parallel
http://product-api-service/products = internal Kubernetes Service endpoint of the API

## 7. Resource Requests, Limits, and FinOps

### Final API Resource Configuration

```yaml
resources:
  requests:
    cpu: 100m
    memory: 64Mi
  limits:
    cpu: 250m
    memory: 128Mi
```

### Observed Metrics

Observed API pod usage during testing showed the following approximate ranges:

* **CPU:** up to **92m–103m** per API pod during load tests
* **Memory:** around **39Mi–50Mi** per API pod

Based on these observations, the API resources were right-sized to better match actual runtime behavior. A CPU request of **100m** is appropriate because the API pods were consistently using close to **100m** during load, while a memory request of **64Mi** is sufficient for the observed memory usage.

### HPA Observation

During load testing:

* HPA target was **50% CPU**
* CPU utilization increased above the target during load
* API replicas scaled beyond the base **4 replicas**
* Additional API pods were created automatically to handle the traffic

This demonstrates that the API tier can automatically scale out under load and improve availability during traffic spikes.

### FinOps Optimization Opportunities

1. **Right-size API resources** based on observed CPU and memory usage instead of over-allocating.
2. **Use HPA** so additional pods are created only when traffic increases.
3. **Keep persistence only for the database tier**, while the API remains stateless.
4. Use a **lightweight API framework** and small container image to reduce compute overhead.

---

## 8. Conclusion

The implemented solution satisfies the assignment requirements for:

* multi-tier Kubernetes deployment
* external API exposure
* internal-only database access
* persistent database storage
* self-healing
* rolling updates
* HPA-based autoscaling
* configuration and secret management
* basic FinOps optimization based on observed metrics

The solution follows Kubernetes best practices using **Deployments, Services, ConfigMaps, Secrets, PVC, Ingress, and HPA** to provide a scalable and maintainable application.

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const existingAdmin = await prisma.user.findUnique({
    where: { username: "admin" },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("admin123", 10);
    await prisma.user.create({
      data: {
        username: "admin",
        passwordHash,
        role: "ADMIN",
      },
    });
    console.log("Created default admin user (admin / admin123)");
  }

  const groupCount = await prisma.hypervisorGroup.count();
  if (groupCount === 0) {
    const proxmoxGroup = await prisma.hypervisorGroup.create({
      data: {
        name: "Proxmox Production Cluster",
        type: "Proxmox",
        description: "Cluster utama untuk layanan produksi dan internal",
      },
    });

    const vmwareGroup = await prisma.hypervisorGroup.create({
      data: {
        name: "VMware ESXi Lab",
        type: "VMware",
        description: "Environment pengujian dan staging",
      },
    });

    const node1 = await prisma.node.create({
      data: {
        groupId: proxmoxGroup.id,
        name: "pve-node-01",
        ipAddress: "10.10.10.11",
        managementPort: 8006,
        url: "https://10.10.10.11:8006",
        notes: "Primary Dell PowerEdge R740",
      },
    });

    const node2 = await prisma.node.create({
      data: {
        groupId: proxmoxGroup.id,
        name: "pve-node-02",
        ipAddress: "10.10.10.12",
        managementPort: 8006,
        url: "https://10.10.10.12:8006",
        notes: "Secondary node untuk container LXC",
      },
    });

    const esxiNode = await prisma.node.create({
      data: {
        groupId: vmwareGroup.id,
        name: "esxi-lab-01",
        ipAddress: "10.10.20.10",
        managementPort: 443,
        url: "https://10.10.20.10",
        notes: "Standalone ESXi host",
      },
    });

    const vmDocker = await prisma.guest.create({
      data: {
        nodeId: node1.id,
        name: "docker-prod-01",
        type: "VM",
        vmid: 101,
        ipAddress: "10.10.10.101",
        os: "Ubuntu 24.04 LTS",
        status: "running",
      },
    });

    const lxcProxy = await prisma.guest.create({
      data: {
        nodeId: node2.id,
        name: "nginx-proxy-manager",
        type: "LXC",
        vmid: 201,
        ipAddress: "10.10.10.201",
        os: "Debian 12",
        status: "running",
      },
    });

    const vmStaging = await prisma.guest.create({
      data: {
        nodeId: esxiNode.id,
        name: "app-staging",
        type: "VM",
        vmid: 301,
        ipAddress: "10.10.20.50",
        os: "Rocky Linux 9",
        status: "running",
      },
    });

    await prisma.serviceBookmark.createMany({
      data: [
        {
          guestId: vmDocker.id,
          name: "Portainer CE",
          port: 9000,
          protocol: "http",
          url: "http://10.10.10.101:9000",
          description: "Manajemen container Docker",
          tags: "docker,management",
          isFavorite: true,
        },
        {
          guestId: vmDocker.id,
          name: "Grafana Monitoring",
          port: 3000,
          protocol: "http",
          url: "http://10.10.10.101:3000",
          description: "Dashboard metrik server",
          tags: "monitoring,metrics",
          isFavorite: true,
        },
        {
          guestId: lxcProxy.id,
          name: "Nginx Proxy Manager",
          port: 81,
          protocol: "http",
          url: "http://10.10.10.201:81",
          description: "Reverse proxy & SSL manager",
          tags: "proxy,ssl",
          isFavorite: false,
        },
        {
          guestId: vmStaging.id,
          name: "GitLab Runner UI",
          port: 8080,
          protocol: "http",
          url: "http://10.10.20.50:8080",
          description: "CI/CD Staging endpoint",
          tags: "cicd,staging",
          isFavorite: false,
        },
      ],
    });

    await prisma.activityLog.create({
      data: {
        username: "system",
        action: "CREATE",
        entityType: "DATABASE",
        details: "Inisialisasi data awal SafeBM (2 Group, 3 Node, 3 Guest, 4 Service)",
      },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

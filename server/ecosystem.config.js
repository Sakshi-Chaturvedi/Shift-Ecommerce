module.exports = {
  apps: [
    {
      name: "quickcommerce-backend",
      script: "./server.js",
      instances: "max", // Utilize all CPU cores
      exec_mode: "cluster",
      watch: false,
      max_memory_restart: "1G", // Auto-restart if memory exceeds 1GB
      env_production: {
        NODE_ENV: "production",
      },
      env_development: {
        NODE_ENV: "development",
      },
      log_date_format: "YYYY-MM-DD HH:mm Z",
      error_file: "logs/pm2-error.log",
      out_file: "logs/pm2-out.log",
      merge_logs: true
    },
  ],
};

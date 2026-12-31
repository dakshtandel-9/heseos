// PM2: two workers (one per KVM 2 core), reloaded one at a time so deploys have no downtime.
const root = process.env.APP_ROOT || '/var/www/heseos';
module.exports = {
  apps: [{
    name: 'heseos',
    cwd: `${root}/current`,
    script: 'node_modules/next/dist/bin/next',
    args: `start -H 127.0.0.1 -p ${process.env.APP_PORT || 3000}`,
    exec_mode: 'cluster',
    instances: 2,
    max_memory_restart: '1500M',
    env: { NODE_ENV: 'production' },
  }],
};

const express = require("express");
const cors = require("cors");
const os = require("os");

const app = express();
const port = process.env.PORT || 3000;
const version = process.env.APP_VERSION || "v1";
const message = process.env.MESSAGE || "Hello from the DevOps Practical Backend";

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.type("text/plain").send("Hello, World!");
});

app.get("/api", (_req, res) => {
  res.json({
    app: "devops-practical-backend",
    message,
    version,
    hostname: os.hostname(),
    platform: os.platform(),
    timestamp: new Date().toISOString()
  });
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", version, timestamp: new Date().toISOString() });
});

app.get("/api/secret-demo", async (_req, res) => {
  const secretName = process.env.SECRET_NAME;
  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "us-east-1";

  if (!secretName) {
    return res.status(400).json({ error: "Set SECRET_NAME to read from AWS Secrets Manager." });
  }

  try {
    const { SecretsManagerClient, GetSecretValueCommand } = require("@aws-sdk/client-secrets-manager");
    const client = new SecretsManagerClient({ region });
    const result = await client.send(new GetSecretValueCommand({ SecretId: secretName }));
    const secretValue = result.SecretString || Buffer.from(result.SecretBinary || "", "base64").toString("utf8");
    res.json({ secretName, region, secretValue });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend ${version} listening on http://localhost:${port}`);
});

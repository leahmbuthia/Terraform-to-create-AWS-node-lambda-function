const { SecretsManagerClient, GetSecretValueCommand } = require("@aws-sdk/client-secrets-manager");
const { SESClient } = require("@aws-sdk/client-ses");

let sm = null;
let ses = null;

// Initialize AWS clients
if (process.env.NODE_ENV === "production") {
  sm = new SecretsManagerClient({ region: "us-east-1" });
  ses = new SESClient({ region: "us-east-1" });
} else if (process.env.NODE_ENV === "development") {
  // ✅ Development: Use local AWS credentials from .env
  if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
    ses = new SESClient({
      region: "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
      }
    });
    console.log("✅ AWS SES client initialized in development mode");
  } else {
    console.warn("⚠️ AWS credentials not found in .env - email logging will be used");
  }
}

async function getSecret(name) {
  // ✅ If running locally, use .env
  if (process.env.NODE_ENV === "development") {
    if (name === process.env.MONGO_SECRET_NAME) {
      return process.env.MONGO_URI;
    }
    if (name === process.env.JWT_SECRET_NAME) {
      return process.env.JWT_SECRET;
    }
  }

  // ✅ Otherwise use AWS Secrets Manager (production)
  const res = await sm.send(new GetSecretValueCommand({ SecretId: name }));
  return res.SecretString;
}

module.exports = { getSecret, ses };
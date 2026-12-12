const bcrypt = require("bcrypt");

(async () => {
  const password = process.env.PASSWORD_TO_HASH;
  if (!password) {
    throw new Error("Set PASSWORD_TO_HASH in the environment before running this helper.");
  }
  const hash = await bcrypt.hash(password, 12);
  process.stdout.write(`${hash}\n`);
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

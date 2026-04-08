let BASE_URL = "";

export const setBaseUrl = (ip, port) => {
  BASE_URL = `http://${ip}:${port}`;
};

const handleRes = async (res) => {
  if (!res.ok) {
    throw new Error("API failed");
  }
  return res;
};

export const getFolders = async () => {
  const res = await fetch(`${BASE_URL}/api/specs/folders`);
  await handleRes(res);
  return res.json();
};

export const getFiles = async (folder) => {
  const res = await fetch(`${BASE_URL}/api/specs/files?folder=${folder}`);
  await handleRes(res);
  return res.json();
};

export const getFileContent = async (folder, file) => {
  const res = await fetch(
    `${BASE_URL}/api/specs/file?folder=${folder}&file=${file}`,
  );
  await handleRes(res);
  return res.text();
};

export const saveYaml = async (folder, file, yaml) => {
  const res = await fetch(
    `${BASE_URL}/api/specs/save?folder=${folder}&file=${file}`,
    {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: yaml,
    },
  );

  await handleRes(res);
};

export const saveJsonSpec = async (fileName, json) => {
  const res = await fetch(`${BASE_URL}/api/specs/save-json?file=${fileName}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: json,
  });

  await handleRes(res);
};

export const generateModule = async (fileName) => {
  const res = await fetch(
    `${BASE_URL}/api/specs/generateModuleFromSpec?file=${fileName}`,
    { method: "POST" },
  );

  await handleRes(res);
  return res.text();
};

export const generateDomainSpecs = async () => {
  const res = await fetch(`${BASE_URL}/api/specs/generateDomainSpecs`, {
    method: "POST",
  });

  await handleRes(res);
  return res.text();
};

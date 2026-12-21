async function checkEntry(base, apikey, jwt, event) {
  if (
    !jwt ||
    typeof event !== "string" ||
    !/^([0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12})$/i.test(event)
  )
    throw Error("Inscrição necessária");
  const response = await fetch(base + "/rest/v1/rpc/lonas_entry", {
    method: "POST",
    headers: {
      apikey,
      Authorization: "Bearer " + jwt,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ event }),
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw Error("Inscrição indisponível");
  const capacity = await response.json();
  if (![8, 16].includes(capacity))
    throw Error("O evento requer 8 ou 16 inscritos");
  return capacity;
}
module.exports = { checkEntry };

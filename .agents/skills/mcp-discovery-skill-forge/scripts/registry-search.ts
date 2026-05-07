type Args = {
  search?: string;
  limit: number;
  cursor?: string;
  includeDeleted?: boolean;
  updatedSince?: string;
  version?: string;
};

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

function parseArgs(): Args {
  const limitRaw = getArg("--limit");
  const parsed = limitRaw ? Number(limitRaw) : 30;
  const safeLimit = Number.isFinite(parsed)
    ? Math.min(100, Math.max(1, parsed))
    : 30;

  return {
    search: getArg("--search"),
    limit: safeLimit,
    cursor: getArg("--cursor"),
    includeDeleted: hasFlag("--include-deleted"),
    updatedSince: getArg("--updated-since"),
    version: getArg("--version"),
  };
}

function buildUrl(args: Args): string {
  const url = new URL("https://registry.modelcontextprotocol.io/v0.1/servers");
  url.searchParams.set("limit", String(args.limit));

  if (args.search) url.searchParams.set("search", args.search);
  if (args.cursor) url.searchParams.set("cursor", args.cursor);
  if (args.includeDeleted) url.searchParams.set("include_deleted", "true");
  if (args.updatedSince) url.searchParams.set("updated_since", args.updatedSince);
  if (args.version) url.searchParams.set("version", args.version);

  return url.toString();
}

async function main() {
  const args = parseArgs();
  const url = buildUrl(args);

  const res = await fetch(url, {
    headers: {
      Accept: "application/json, application/problem+json",
    },
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`Request failed: ${res.status} ${res.statusText}`);
    console.error(body);
    process.exit(1);
  }

  const json = await res.json();
  console.log(JSON.stringify({ query: args, url, result: json }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

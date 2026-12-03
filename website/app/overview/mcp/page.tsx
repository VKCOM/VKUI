'use client';

import { useEffect } from 'react';

const agentsPath = `${process.env.NEXT_PUBLIC_VKUI_DOCS_BASE_PATH || ''}/overview/agents/`;

export default function LegacyMcpPage() {
  useEffect(() => {
    const { search, hash } = window.location;
    window.location.replace(`${agentsPath}${search}${hash || '#mcp'}`);
  }, []);

  return (
    <p>
      <a href={`${agentsPath}#mcp`}>Открыть документацию MCP-сервера</a>
    </p>
  );
}

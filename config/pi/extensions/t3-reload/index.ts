import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function t3Reload(pi: ExtensionAPI) {
	pi.on("session_start", (event, ctx) => {
		if (ctx.mode !== "rpc") return;

		pi.registerCommand("reload", {
			description:
				"Reload Pi extensions, skills, prompts, themes, context files and MCP servers in this thread",
			async handler(args, command) {
				if (args.trim()) {
					command.ui.notify("Usage: /reload", "warning");
					return;
				}
				if (!command.isIdle()) {
					command.ui.notify(
						"Wait for the current turn to finish before you use /reload.",
						"warning",
					);
					return;
				}
				await command.reload();
			},
		});

		if (event.reason === "reload") {
			ctx.ui.notify(
				"Pi reloaded this thread’s resources. MCP servers can take a moment to reconnect.",
				"info",
			);
		}
	});
}

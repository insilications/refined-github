import * as pageDetect from "github-url-detection";
import memoize from "memoize";
import features from "../feature-manager.js";
import { isRepoCommitListRoot } from "../github-helpers/index.js";
import GitHubFileUrl from "../github-helpers/github-file-url.js";
import getDefaultBranch from "../github-helpers/get-default-branch.js";
import openTabs from "../helpers/open-tabs.js";

const getUrl = memoize(async (defaultUrl) => {
	defaultUrl.branch = await getDefaultBranch();
	return defaultUrl;
});

function init(signal: AbortSignal): void {
	// 	console.log("PORRA");
	document.addEventListener(
		"keydown",
		async (event) => {
			if (event.altKey && event.code === "KeyS") {
				const isRepoRoot = pageDetect.isRepoRoot();
				let defaultBranch = new GitHubFileUrl(location.href);
				defaultBranch = await getUrl(defaultBranch);
				// 				console.log(`defaultBranch:`, defaultBranch);
				if (isRepoRoot) {
					// 					console.log(`getSourceGraphOnDefaultBranch 0`);
					void openTabs([
						`https://sourcegraph.com/github.com/${defaultBranch.user}/${defaultBranch.repository}@${defaultBranch.branch}`,
					]);
				} else {
					// 					console.log(`getSourceGraphOnDefaultBranch 1`);
					void openTabs([
						// @ts-expect-error
						`https://sourcegraph.com/github.com/${defaultBranch.user}/${defaultBranch.repository}@${defaultBranch.branch}/-/${defaultBranch.route}/${defaultBranch.filePath}${defaultBranch.internalUrl.hash}`,
					]);
				}
			}
		},
		{ signal },
	);
}

// https://sourcegraph.com/github.com/langfuse/langfuse@main
// https://sourcegraph.com/github.com/langfuse/langfuse@main/-/blob/web/jest.config.mjs
// https://github.com/colinhacks/zod/blob/main/packages/bench/safeparse.ts#L32

void features.add(import.meta.url, {
	include: [
		pageDetect.isRepoTree,
		pageDetect.isSingleFile,
		isRepoCommitListRoot,
	],
	exclude: [pageDetect.isRepoFile404],
	init,
});

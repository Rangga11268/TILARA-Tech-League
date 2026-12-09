import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { repoUrl, filePath, patchedContent, title } = await req.json();
    const token = process.env.GITHUB_TOKEN;

    const match = String(repoUrl || "").match(/github\.com\/([^/]+)\/([^/.]+)/i);
    if (!token || !match) {
      return NextResponse.json({
        simulated: true,
        prUrl: "https://github.com/Rangga11268/TILARA-Tech-League/pull/1",
      });
    }

    const [, owner, repo] = match;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    };

    // 1. Get main branch SHA
    const refRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/ref/heads/main`, { headers });
    if (!refRes.ok) throw new Error("Failed to read main branch");
    const refData = await refRes.json();
    const baseSha = refData.object.sha;

    // 2. Create new branch
    const branchName = `fix/tilara-a11y-${Date.now()}`;
    await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs`, {
      method: "POST",
      headers,
      body: JSON.stringify({ ref: `refs/heads/${branchName}`, sha: baseSha }),
    });

    // 3. Get existing file SHA (if present) and commit patch
    const fileRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${branchName}`, { headers });
    const fileData = fileRes.ok ? await fileRes.json() : null;

    await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: `fix(a11y): ${title || "verified accessibility patch via TILARA"}`,
        content: Buffer.from(patchedContent || "", "utf8").toString("base64"),
        branch: branchName,
        ...(fileData?.sha ? { sha: fileData.sha } : {}),
      }),
    });

    // 4. Open Pull Request
    const prRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: `fix(a11y): ${title || "TILARA Verified Accessibility Patch"}`,
        head: branchName,
        base: "main",
        body: "Automated accessibility patch verified in TILARA sandbox (0 Regression).",
      }),
    });

    const prData = await prRes.json();
    return NextResponse.json({ simulated: false, prUrl: prData.html_url });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create PR" },
      { status: 500 }
    );
  }
}

import { prisma } from '../shared/prisma.js';
import { initRedis, redis } from '../shared/redis.js';

export type CategoryNode = { id: string; name: string; slug: string; parentId: string | null; children: CategoryNode[] };

const CACHE_KEY = 'categories:tree:v1';
const CACHE_TTL_SECONDS = 60 * 60;

export class CategoryService {
  async getTreeCached(): Promise<CategoryNode[]> {
    await initRedis();
    const cached = await redis.get(CACHE_KEY);
    if (cached) return JSON.parse(cached);

    const rows = await prisma.category.findMany({ select: { id: true, name: true, slug: true, parentId: true } });
    const byId = new Map<string, CategoryNode>();
    for (const r of rows) byId.set(r.id, { ...r, parentId: r.parentId ?? null, children: [] });

    const roots: CategoryNode[] = [];
    for (const node of byId.values()) {
      if (node.parentId && byId.has(node.parentId)) byId.get(node.parentId)!.children.push(node);
      else roots.push(node);
    }

    await redis.setEx(CACHE_KEY, CACHE_TTL_SECONDS, JSON.stringify(roots));
    return roots;
  }

  // DFS traversal: collect all descendant category IDs from a given node
  dfsCollectDescendantIds(node: CategoryNode, out: string[] = []) {
    out.push(node.id);
    for (const ch of node.children) this.dfsCollectDescendantIds(ch, out);
    return out;
  }

  findNodeById(tree: CategoryNode[], id: string): CategoryNode | null {
    const stack = [...tree];
    while (stack.length) {
      const n = stack.pop()!;
      if (n.id === id) return n;
      for (const ch of n.children) stack.push(ch);
    }
    return null;
  }
}

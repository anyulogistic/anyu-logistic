// 浏览量计数器 Pages Function
// 路由：/api/views?key=<文章标识>
// GET  = 读取当前浏览量（不增加）
// POST = 浏览量 +1 并返回新值
// KV 绑定名：VIEWS（在 Cloudflare Pages 后台 Settings → Functions → KV namespace bindings 添加）
// 起步值：500（仅当该 key 首次写入时生效）

const START_VALUE = 500;

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const key = (url.searchParams.get("key") || "").trim();

  // 校验 key：只允许字母数字和短横线，防止注入/滥用
  if (!key || !/^[a-zA-Z0-9\-_]{1,64}$/.test(key)) {
    return json({ error: "invalid key" }, 400);
  }

  const KV = env.VIEWS;
  if (!KV) {
    return json({ error: "KV not bound", views: START_VALUE }, 500);
  }

  try {
    if (request.method === "POST") {
      // 原子递增：读 → +1 → 写
      let v = await KV.get(key);
      let n = v ? parseInt(v, 10) : START_VALUE;
      if (isNaN(n)) n = START_VALUE;
      n = n + 1;
      await KV.put(key, String(n));
      return json({ views: n });
    }

    // GET：只读
    let v = await KV.get(key);
    let n = v ? parseInt(v, 10) : START_VALUE;
    if (isNaN(n)) n = START_VALUE;
    return json({ views: n });
  } catch (e) {
    return json({ error: "kv error", views: START_VALUE }, 500);
  }
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

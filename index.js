const http = require("http");
const { createPath } = require("./helpers/createPaht");
const fs = require("fs").promises;

const PORT = 3000;
createPath;

const server = http.createServer(async (req, res) => {
  if (req.url === "/") {
    const html = await fs.readFile(createPath("pages", "index.html"), "utf-8");
    res.writeHead(200, {
      "content-type": "text/html",
    });
    res.write(html);
    res.end();
  } else if (req.url.split("?")[0] === "/api/users" && req.method === "GET") {
    let users = JSON.parse(await fs.readFile(createPath("db", "users.json"), "utf-8"));
    const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);

    const name = parsedUrl.searchParams.get("name");
    if (name) {
      users = users.filter(u => u.name.toLowerCase().replace(/[^a-z]/g, '').includes(name.toLowerCase().replace(/[^a-z]/g, '')));
    }

    const sort = parsedUrl.searchParams.get("sort");
    if (sort === ">") {
      users.sort((a, b) => b.age - a.age);
    } else if (sort === "<") {
      users.sort((a, b) => a.age - b.age);
    }

    const limit = parsedUrl.searchParams.get("limit");
    if (limit && !isNaN(parseInt(limit))) {
      users = users.slice(0, parseInt(limit));
    }

    res.writeHead(200, {
      "content-type": "application/json",
    });

    res.write(JSON.stringify(users));
    res.end();
  } else if (req.url.split("?")[0].match(/\/api\/users\/([0-9]+)/) && req.method === "GET") {
    const userId = req.url.split("/").at(-1);
    const users = JSON.parse(await fs.readFile(createPath("db", "users.json"), "utf-8"));
    const user = users.find(u => u.id === parseInt(userId));

    if (user) {
      res.writeHead(200, {
        "content-type": "application/json",
      });
      res.write(JSON.stringify(user));
    } else {
      res.writeHead(404, {
        "content-type": "application/json",
      });
      res.write(JSON.stringify({ error: "User not found" }));
    }
    res.end();
  } else {
    const html = await fs.readFile(createPath("pages", "error.html"), "utf-8");
    res.writeHead(404);
    res.write(html);
    res.end();
  }
});

server.listen(PORT, (err) =>
  err ? console.log(err) : console.log(`Server is running ${PORT}`),
);




# Publishing

Drop a markdown file in this folder and push. The file name becomes the URL (`/writing/<file-name>`).

```md
---
title: What a limit order book taught me
date: 2027-01-15
kind: research
tags: c++, market microstructure
excerpt: One or two sentences shown in lists.
---

Body in markdown.
```

`kind` is one of `article`, `journal`, `research`, `review`.
Medium posts are pulled in automatically at every build (`scripts/fetch.mjs`).

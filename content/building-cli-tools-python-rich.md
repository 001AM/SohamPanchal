---
title: Building CLI Tools with Python and Rich
date: 2025-11
kind: article
tags: developer tools
excerpt: How Rich transforms boring command-line scripts into tools people actually enjoy using.
---

Most developer tools start as scripts. A quick Python file that automates something tedious. Then someone else needs to use it, and suddenly you need argument parsing, help text, error messages, and progress indicators. This is where Rich comes in.

Rich isn't just about making output colorful. It's about information hierarchy. When your CLI dumps a wall of text, nothing stands out. With Rich's panels, tables, and syntax highlighting, users can scan output and find what matters instantly.

I structure my CLIs around three Rich components: Console for output, Progress for long operations, and Table for structured data. The Console handles all printing and automatically adapts to terminal width. Progress shows real-time status for multi-step operations. Tables replace ad-hoc string formatting.

Error handling gets special treatment. Instead of stack traces, I use Rich's Panel with a red border for errors and yellow for warnings. The panel includes the error message, a hint for common fixes, and a reference to documentation. Users solve problems without asking me.

For complex tools, I add a Tree view of the operation plan before execution. 'Here's what I'm about to do - proceed?' This builds trust and catches mistakes before they happen. Rich's Tree component makes this trivial to implement.

The pattern I've settled on: Click for argument parsing (it has the best help generation), Rich for all output, and a thin 'presenter' layer between business logic and display. The business logic returns data structures, the presenter formats them with Rich. This keeps the code testable and the output beautiful.

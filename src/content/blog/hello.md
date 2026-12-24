---
title: "Hello"
description: "A placeholder post, here to check how the page looks."
pubDate: 2026-12-24
tags: ["meta"]
draft: true
---
This is the first post. It exists so the styles can be checked. It never ships while it is a draft.

## What goes here

Notes on RL environments and training recipes. Short, plain, and written after the thing works.

```python
def reward(trace):
    return 1.0 if trace.passed else 0.0
```

> A reward is a promise about what you want. Read it twice.

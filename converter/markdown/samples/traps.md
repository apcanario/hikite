---
title: Traps of Markdown
draft: true
---
# Traps

<script>alert(1)</script>

<img src=x onerror=alert(2)> <iframe src="https://evil.example/a"></iframe>

A [script link](javascript:alert(3)), <a href="javascript:alert(4)">raw one</a>, [data](data:text/html;base64,PHNjcmlwdD4=),
[a title](https://house.example/ "<script>alert(5)</script>") and ![outside](https://evil.example/b.png "x") and ![near](pictures/c.png).

<style>@import url(https://evil.example/d.css);</style>
<meta http-equiv="refresh" content="0;url=https://evil.example/">
<base href="https://evil.example/">
<svg onload="alert(6)"><script>alert(7)</script></svg>

Last words.

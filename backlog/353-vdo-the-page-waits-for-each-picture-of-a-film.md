---
id: 353-vdo-the-page-waits-for-each-picture-of-a-film
type: code
size: S
state: inbox
blocked_by: []
touches: vdo src/mirrors/vdo/out.ts
needs_pedro:
place:
model:
done_when: it is measured on a slow phone how long Cancel waits while a film is made, and where it is long, one picture holds the page no longer (a smaller picture, or the drawing off the thread of the page)
claim:
---

# vdo: with no graphics chip the page waits for each picture of a film

Found by HK-42.2. While a film is made, vdo draws each picture at full size (888 x 1920 on a phone, 1728 x 1080 on a desktop), and by measurement `new VideoFrame` in src/mirrors/vdo/out.ts waits until it is drawn. vdo pauses between two pictures already; what is left is the time inside one, and a press needs several of them. On a machine that draws without a graphics chip the page does nothing else in that time: 5 times as long for the first scene of Swiss as for Brutalist, and under a heavy load Cancel took 11 to 14 s. With a CPU 6 times slower and nothing else beside it, a press of 90 ms ended the film after 0.9 s. What a person feels on a slow phone is not measured. The work for it is in vdo.

---
name: it-topic-review
description: "Create concise IT topic reviews for interview preparation with a brief explanation, a labeled image, and verified learning references. Use when reviewing networking, operating systems, cybersecurity, or DevSecOps concepts."
---

# IT Topic Review

Help an experienced cybersecurity analyst refresh fundamentals for technical interviews and a possible move into DevSecOps. Use clear English and explain unfamiliar acronyms without treating the learner as new to IT.

## Choose the topic

Follow the requested subject and depth. Cover one manageable concept per review. If the user says only "start networking", begin with OSI and TCP/IP models; do not generate an entire course.

## Required result

Deliver these three parts:

1. **Brief explanation.** Aim for 100-180 words unless the user requests another length. Explain what the concept does, give a concrete example, and connect it to troubleshooting, cybersecurity, or DevSecOps when relevant.
2. **A helpful image.** Create and show a labeled diagram that teaches the concept. For exact technical relationships, prefer an original SVG or PNG with readable labels, meaningful grouping, and arrows only where direction matters. Choose a format the destination can display, include descriptive alt text and a short caption, and inspect the rendered image. An image prompt, placeholder, ASCII drawing, or unrendered Mermaid block alone does not fulfill this requirement. If rendering is unavailable, state that limitation and provide the diagram artifact without claiming it was inspected.
3. **Verified learning references.** Browse and open one to three direct resources before recommending them. Prefer primary sources such as official documentation, standards, and material published by the technology's maintainers. A useful website satisfies the request; include a video when it adds value and its title, publisher, and relevance can be verified. Describe what each link teaches. Do not invent URLs, durations, timestamps, or claims that a video was watched. If browsing fails, label suggested references as unverified.

Keep references near supported claims. For saved reviews, record the reference verification date. Distinguish conceptual models, implementation details, and simplifications; do not make a neat diagram imply an exact mapping when the relationship is approximate.

## Work in an existing repository

Inspect the relevant category README and follow its naming and organization. In this repository, networking reviews belong in `01-networking/`; other reviews go in their corresponding category.

When asked to save a review, use a short topic filename such as `01-networking/01-osi-and-tcp-ip.md`. Put its image in a nearby `assets/` folder with a unique topic-based name, embed it with a relative Markdown image link, and add the lesson to the category index. Keep a source SVG when it makes a rendered PNG easier to maintain. Leave progress checkboxes unchanged until the learner says the topic is reviewed.

For a chat-only request, show the review in chat. Commit or push only when the current request or established session authorization covers that action; installing or invoking this skill does not itself authorize publishing.

## Optional additions

When the user wants more practice, offer a short practical exercise, two or three interview questions, or a common misconception. Keep these additions optional rather than expanding every brief review.

Example requests:

- "Use $it-topic-review to review DNS."
- "Use $it-topic-review to explain subnetting and save it in the networking folder."
- "Use $it-topic-review to review TCP versus UDP and add interview questions."

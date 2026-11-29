---
name: it-topic-review
description: "Create concise IT topic reviews for interview preparation with a brief explanation, a labeled image, and verified website and YouTube video references. Use when reviewing networking, operating systems, cybersecurity, or DevSecOps concepts."
---

# IT Topic Review

Help an experienced cybersecurity analyst refresh fundamentals for technical interviews and a possible move into DevSecOps. Use clear English and explain unfamiliar acronyms without treating the learner as new to IT.

## Choose the topic

Follow the requested subject and depth. Cover one manageable concept per review. If the user says only "start networking", begin with OSI and TCP/IP models; do not generate an entire course.

## Required result

Deliver these three parts:

1. **Brief explanation.** Aim for 100-180 words unless the user requests another length. Explain what the concept does, give a concrete example, and connect it to troubleshooting, cybersecurity, or DevSecOps when relevant.
2. **A helpful image.** Create and show a labeled diagram that teaches the concept. For exact technical relationships, prefer an original SVG or PNG with readable labels, meaningful grouping, and arrows only where direction matters. Choose a format the destination can display, include descriptive alt text and a short caption, and inspect the rendered image. An image prompt, placeholder, ASCII drawing, or unrendered Mermaid block alone does not fulfill this requirement. If rendering is unavailable, state that limitation and provide the diagram artifact without claiming it was inspected.
3. **Verified websites and a YouTube video.** Include one to three authoritative websites plus one relevant YouTube video for each topic. Browse and check the resources before recommending them. Prefer official documentation, standards, and material from technology maintainers for websites, and original educational or official publisher channels for videos. Give direct links and explain what each resource teaches. Include the video's title and channel; verify its topic coverage using the video page, publisher description, chapters, or transcript. Add useful timestamps only when they can be verified. Do not invent URLs, durations, timestamps, or claims that a video was watched. If no suitable YouTube video can be verified, explain the missing reference. Label any references that could not be checked as unverified.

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

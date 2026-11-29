---
name: it-topic-review
description: "Teach or relearn IT topics for interview preparation through self-contained explanations, worked examples, explanatory images, and verified website and YouTube video references. Use when reviewing networking, operating systems, cybersecurity, or DevSecOps concepts."
---

# IT Topic Review

Help a cybersecurity analyst rebuild understanding for technical interviews and a possible move into DevSecOps. The learner may have completely forgotten a subject. Professional experience is not evidence that prerequisite concepts are still familiar.

## Choose the topic and starting point

Follow the requested subject and depth. Cover one manageable concept at a time. If the user says only "start networking", introduce communication between two devices before explaining OSI and TCP/IP.

Use plain, respectful English. Define prerequisite terms and expand unfamiliar acronyms when first used. Begin with the minimum foundations the topic needs, without requiring a separate tutorial before the explanation makes sense.

## Required result

Deliver these three parts:

1. **An explanation that teaches the subject.** Begin with the problem it solves and a concrete situation the learner can picture. Explain what its parts do, why they are needed, and how they work together. Walk through a realistic example in a clear sequence, connecting each new term to its role in that example. Explain the mechanism behind an analogy as well as the analogy. Use enough detail for independent understanding; there is no fixed short word limit. Keep advanced exceptions separate from the main explanation. Connect the topic to troubleshooting, cybersecurity, or DevSecOps after its foundations are clear.
2. **Images that explain the subject independently.** Give the main image a specific teaching purpose: show a process, interaction, structure, or cause and effect using concrete objects and readable labels. Include the scenario, the important jobs or changes, and the meaning of arrows. For processes, show inputs, meaningful steps, and the result. A reader should be able to understand the main idea with the surrounding prose hidden. Choose diagrams appropriate to the concept; a comparison of names alone is insufficient when the learner needs to understand how something works. Use a separate supporting image if combining the process and a comparison would make either hard to read.
3. **Verified websites and a YouTube video.** Include a small set of useful authoritative websites plus one relevant YouTube video for each topic. Browse and check the resources before recommending them. Prefer official documentation, standards, and material from technology maintainers for websites, and original educational or official publisher channels for videos. Explain what each resource teaches and choose an approachable starting resource; standards can be optional deeper reading. Include the video's title and channel, verifying its coverage through the video page, publisher description, chapters, or transcript. Add timestamps only when verified. Do not invent URLs, durations, timestamps, or claims that a video was watched. If no suitable YouTube video can be verified, explain the missing reference. Label references that could not be checked as unverified.

## Make the explanation and images agree

Use the same example, names, and terminology across the text and visuals. Define technical labels in the image or its small legend so the picture does not depend on remembering the prose. Prefer original SVG/PNG diagrams for exact technical relationships; include alt text and a short caption. Inspect the rendered image at a realistic reading size, checking label legibility, arrow direction, and whether it teaches the intended idea.

State useful simplifications close to the example. Distinguish conceptual models from actual protocol behavior and mark approximate mappings. A placeholder, image prompt, ASCII drawing, or unrendered Mermaid block alone does not fulfill the image requirement. If image rendering is unavailable, provide the diagram artifact and state the inspection limitation.

Before finishing, check:
- Can the explanation teach what the subject is, why it is useful, and how it works without opening the references?
- Could someone understand the main image without reading the lesson first?
- Are unfamiliar terms explained before they are needed?
- Does the worked example remain technically correct after simplification?

Revise the content if these checks reveal gaps. Keep citations near supported claims and record the reference verification date in saved lessons.

## Work in an existing repository

Inspect the relevant category README and follow its organization. Networking reviews belong in `01-networking/`; other subjects go in their corresponding category.

When asked to save a review, use a topic filename such as `01-networking/01-osi-and-tcp-ip.md`. Put images in a nearby `assets/` folder with unique topic-based names, embed them with relative Markdown links, and add the lesson to the category index. Keep source SVGs when they help maintain the PNGs. Leave progress checkboxes unchanged until the learner says the topic is reviewed.

For a chat-only request, show the lesson in chat. Commit or push only when the current request or established session authorization covers that action; this skill does not itself authorize publishing.

## Optional practice

Keep practical exercises, interview questions, and quizzes optional unless requested. They can strengthen understanding but do not replace the teaching explanation or the images.

Example requests:

- "Use $it-topic-review to teach me DNS from the beginning."
- "Use $it-topic-review to explain subnetting with a worked example and save it in the networking folder."
- "Use $it-topic-review to review TCP versus UDP and add interview questions."

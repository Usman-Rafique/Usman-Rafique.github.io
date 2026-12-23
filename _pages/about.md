---
layout: profile
permalink: /
title: "M. Usman Rafique"
description: "Machine learning researcher and engineer working on data scaling, reinforcement learning, evaluations, and computer vision."
redirect_from:
  - /about/
  - /about.html
---

<section class="bio-grid" id="about-usman" aria-label="Biography">
  <div class="bio-text">
    <h1>M. Usman Rafique</h1>
    <p class="bio-role">Machine Learning Researcher &amp; Engineer</p>
    <p>I work on large-scale ML systems with a focus on data scaling, reinforcement learning, and evaluations&mdash;currently on data-centric machine learning for behavior autonomy at Zoox.</p>
    <p>My work centers on ML data flywheels: curating training data across stages of model development, building evaluations that expose concrete failure modes, diagnosing capability gaps, and systematically updating data to close them.</p>
    <p id="academic-background">Previously, I worked on applied computer vision and robotics at Toyota Automated Logistics and Kitware. I hold a Ph.D. in Electrical Engineering from the University of Kentucky, where I researched multimodal computer vision and geospatial learning in the Multimodal Vision Research Lab with <a href="https://jacobsn.github.io/">Dr. Nathan Jacobs</a> and <a href="https://sites.google.com/view/dr-cheung">Dr. Samson Cheung</a>.</p>
  </div>
  <div class="bio-portrait">
    <img src="{{ '/images/usman_hs1.jpg' | relative_url }}" alt="Portrait of M. Usman Rafique" width="300" height="300">
  </div>
</section>

<section class="home-section" id="research-projects" aria-labelledby="heading-selected-research">
  <div class="section-header">
    <h2 id="heading-selected-research">Selected Research &amp; Papers</h2>
    <a class="section-header__link" href="{{ '/publications/' | relative_url }}">All publications</a>
  </div>
  <div class="work-list">
    {% assign featured_papers = site.data.projects | where: "category", "research" | where: "featured", true | sort: "featured_order" %}
    {% for item in featured_papers %}
      {% assign is_eager = false %}
      {% if forloop.first %}{% assign is_eager = true %}{% endif %}
      {% include work-row.html item=item eager=is_eager heading_level="h3" %}
    {% endfor %}
  </div>
</section>

<section class="home-section" id="open-source" aria-labelledby="heading-open-source">
  <div class="section-header">
    <h2 id="heading-open-source">Open-Source Software</h2>
    <a class="section-header__link" href="{{ '/portfolio/' | relative_url }}">All projects</a>
  </div>
  <div class="work-list">
    {% assign featured_software = site.data.projects | where: "category", "software" | where: "featured", true | sort: "featured_order" %}
    {% for item in featured_software %}
      {% include work-row.html item=item heading_level="h3" %}
    {% endfor %}
  </div>
</section>

<section class="home-section" id="writing" aria-labelledby="heading-writing">
  <div class="section-header">
    <h2 id="heading-writing">Writing</h2>
    <a class="section-header__link" href="{{ '/year-archive/' | relative_url }}">All writing</a>
  </div>
  <ul class="dated-list">
    {% for post in site.posts %}
      <li class="dated-row">
        <span class="dated-row__date">{{ post.date | date: "%b %Y" }}</span>
        <div class="dated-row__content">
          <a class="dated-row__title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
        </div>
      </li>
    {% endfor %}
  </ul>
</section>

<section class="home-section" id="professional-experience" aria-labelledby="heading-experience">
  <div class="section-header">
    <h2 id="heading-experience">Experience</h2>
    <a class="section-header__link" href="{{ '/experience/' | relative_url }}">Full experience</a>
  </div>
  {% include experience-list.html mode="compact" section="industry" limit=3 %}
</section>

<section class="home-section" id="service-teaching" aria-labelledby="heading-service">
  <div class="section-header">
    <h2 id="heading-service">Service &amp; Teaching</h2>
    <a class="section-header__link" href="{{ '/teaching/' | relative_url }}">Teaching</a>
  </div>
  <p>Area Chair for CVPR 2028 and ICCV 2025 (oversaw 20 submissions), and Senior Program Committee member for AAAI 2027. Recognized as an outstanding reviewer at CVPR (2021, 2023, 2024), BMVC (2021), and WACV (2025), and regular reviewer for CVPR, ICCV, ECCV, WACV, BMVC, NeurIPS, and IEEE/ISPRS journals.</p>
  <p>Previously taught ECE Capstone Design at the University of Kentucky and undergraduate robotics and embedded systems as a Lecturer at Air University. See <a href="{{ '/teaching/' | relative_url }}">teaching details</a> or the <a href="{{ '/news/' | relative_url }}" id="recent-news">archived news log</a>.</p>
</section>

<div class="personal-closing">
  <p>Outside of work, I enjoy playing soccer, though since 2026 I have been much more into running. Lately, I have also been exploring hiking trails and just getting into road cycling.</p>
</div>

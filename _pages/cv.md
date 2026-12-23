---
layout: archive
title: "Curriculum Vitae"
permalink: /cv/
description: "Curriculum vitae of M. Usman Rafique: experience, education, publications, teaching, and academic service."
redirect_from:
  - /resume
---

<p class="page-intro" id="detailed-cv-available-here">
  San Francisco Bay Area, CA &middot; <a href="mailto:usman@urafique.com">usman@urafique.com</a> &middot; <a href="https://scholar.google.com/citations?user=Q84PBTQAAAAJ&amp;hl=en">Google Scholar</a> &middot; <a href="https://github.com/Usman-Rafique">GitHub</a> &middot; <a href="https://www.linkedin.com/in/m-usmanrafique">LinkedIn</a>
</p>

<div class="download-bar no-print">
  <a class="download-link" href="{{ '/files/CV.pdf' | relative_url }}">Download CV (PDF)</a>
  <a class="download-link" href="{{ '/publications/' | relative_url }}">Full Publications List</a>
  <a class="download-link" href="{{ '/experience/' | relative_url }}">Detailed Experience</a>
</div>

<section aria-labelledby="cv-experience">
  <h2 id="cv-experience">Experience</h2>
  {% include experience-list.html mode="full" section="industry" %}

  <h3>Earlier Research &amp; Academic Positions</h3>
  {% include experience-list.html mode="compact" section="earlier" %}
</section>

<section aria-labelledby="education">
  <h2 id="education">Education</h2>
  <ul class="dated-list">
    {% for edu in site.data.experience.education %}
      <li class="dated-row">
        <span class="dated-row__date">{{ edu.period }}</span>
        <div class="dated-row__content">
          <span class="dated-row__heading">{{ edu.degree }}</span>
          <span class="dated-row__meta"> &mdash; {{ edu.institution }}</span>
          {% if edu.details and edu.details != "" %}
            <p class="dated-row__summary">{{ edu.details }}</p>
          {% endif %}
        </div>
      </li>
    {% endfor %}
  </ul>
</section>

<section aria-labelledby="cv-skills">
  <h2 id="cv-skills">Technical Areas</h2>
  <ul class="skill-list">
    {% for skill in site.data.experience.skills %}
      <li><strong>{{ skill.label }}:</strong> {{ skill.items }}</li>
    {% endfor %}
  </ul>
</section>

<section aria-labelledby="selected-publications">
  <div class="section-header">
    <h2 id="selected-publications">Selected Publications &amp; Preprints</h2>
    <a class="section-header__link no-print" href="{{ '/publications/' | relative_url }}">All publications</a>
  </div>
  <ul class="pub-list">
    {% assign featured_ids = "mohsin2026fundamental,bilal2026s3,nasri2026time,zhang2026seen2map,workman2022revisiting,rafique2021unifying,rafique2020gaf" | split: "," %}
    {% assign all_pubs = site.data.publications.journals | concat: site.data.publications.conferences | concat: site.data.publications.preprints %}
    {% for pid in featured_ids %}
      {% assign matched = all_pubs | where: "id", pid | first %}
      {% if matched %}
        {% include publication-item.html pub=matched %}
      {% endif %}
    {% endfor %}
  </ul>
</section>

<section aria-labelledby="teaching">
  <div class="section-header">
    <h2 id="teaching">Teaching</h2>
    <a class="section-header__link no-print" href="{{ '/teaching/' | relative_url }}">Teaching details</a>
  </div>
  <ul class="dated-list">
    <li class="dated-row">
      <span class="dated-row__date">2016 – 2018</span>
      <div class="dated-row__content">
        <a class="dated-row__title" href="{{ '/teaching/uk-1' | relative_url }}">Graduate Student Instructor, University of Kentucky</a>
        <p class="dated-row__summary">ECE Capstone Design I &amp; II; lectures, project guidance, grading, and design reviews.</p>
      </div>
    </li>
    <li class="dated-row">
      <span class="dated-row__date">2015 – 2016</span>
      <div class="dated-row__content">
        <span class="dated-row__heading">Teaching Assistant, Hong Kong Polytechnic University</span>
        <p class="dated-row__summary">Graduate Introduction to Robotics; supported mobile-robot projects.</p>
      </div>
    </li>
    <li class="dated-row">
      <span class="dated-row__date">2010 – 2015</span>
      <div class="dated-row__content">
        <a class="dated-row__title" href="{{ '/teaching/au-1' | relative_url }}">Lecturer, Air University</a>
        <p class="dated-row__summary">Undergraduate Embedded Systems, Mechatronic System Design, and Applied Mechatronics; supervised senior design projects and autonomous robot competitions.</p>
      </div>
    </li>
  </ul>
</section>

<section aria-labelledby="cv-service">
  <h2 id="cv-service">Service &amp; Recognition</h2>
  <ul>
    {% for ac in site.data.experience.service.area_chair %}
      <li><strong>{{ ac.role }}, {{ ac.venue }}</strong>{% if ac.details and ac.details != "" %}: {{ ac.details }}{% endif %}</li>
    {% endfor %}
    <li><strong>Outstanding Reviewer:</strong> {{ site.data.experience.service.outstanding_reviewer | join: "; " }}.</li>
    <li><strong>Conference Reviewing:</strong> {{ site.data.experience.service.conferences | join: ", " }}.</li>
    <li><strong>Journal Reviewing:</strong> {{ site.data.experience.service.journals | join: ", " }}.</li>
  </ul>
</section>

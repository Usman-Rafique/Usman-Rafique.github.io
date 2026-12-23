---
layout: archive
title: "Publications"
permalink: /publications/
description: "Complete reconciled bibliography of journal articles, conference and workshop papers, preprints, dissertation, and dataset by M. Usman Rafique."
---

<p class="page-intro">Complete bibliography of peer-reviewed journal, conference, and workshop articles, alongside recent preprints, Ph.D. dissertation, and public datasets. Also indexed on <a href="https://scholar.google.com/citations?user=Q84PBTQAAAAJ&amp;hl=en">Google Scholar</a>. For curated research highlights and open-source implementations, see <a href="{{ '/portfolio/' | relative_url }}">Research &amp; Projects</a>.</p>

<section aria-labelledby="pub-journals">
  <h2 id="pub-journals">Journal Articles</h2>
  <ul class="pub-list">
    {% for pub in site.data.publications.journals %}
      {% include publication-item.html pub=pub %}
    {% endfor %}
  </ul>
</section>

<section aria-labelledby="pub-conferences">
  <h2 id="pub-conferences">Conference &amp; Workshop Papers</h2>
  <ul class="pub-list">
    {% for pub in site.data.publications.conferences %}
      {% include publication-item.html pub=pub %}
    {% endfor %}
  </ul>
</section>

<section aria-labelledby="pub-preprints">
  <h2 id="pub-preprints">Preprints</h2>
  <ul class="pub-list">
    {% for pub in site.data.publications.preprints %}
      {% include publication-item.html pub=pub %}
    {% endfor %}
  </ul>
</section>

<section aria-labelledby="pub-dissertation">
  <h2 id="pub-dissertation">Dissertation &amp; Dataset</h2>
  <ul class="pub-list">
    {% for pub in site.data.publications.dissertation_and_datasets %}
      {% include publication-item.html pub=pub %}
    {% endfor %}
  </ul>
</section>

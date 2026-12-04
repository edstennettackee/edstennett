source "https://rubygems.org"

# Jekyll 4.4.x. Run with `bundle exec jekyll serve`.
# CloudCannon reads this file to pick the Jekyll version for its builds.
gem "jekyll", "~> 4.4"

# Plugins
group :jekyll_plugins do
  gem "jekyll-sitemap"
  gem "jekyll-seo-tag"
end

# Needed to run `jekyll serve` on Ruby 3.0 and later
gem "webrick", "~> 1.9"

# Windows and JRuby do not include zoneinfo files, so bundle the tzinfo-data gem
platforms :windows, :jruby do
  gem "tzinfo", ">= 1", "< 3"
  gem "tzinfo-data"
end

# Performance booster for watching directories on Windows
gem "wdm", "~> 0.2", platforms: [:windows]

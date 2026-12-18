import * as migration_20261122_175444 from './20261122_175444';
import * as migration_20261123_120000 from './20261123_120000';
import * as migration_20261123_130000 from './20261123_130000';
import * as migration_20261126_153218_add_404_site_settings_fields from './20261126_153218_add_404_site_settings_fields';
import * as migration_20261128_180524_add_page_specific_seo_fields from './20261128_180524_add_page_specific_seo_fields';
import * as migration_20261128_183714_add_privacy_terms_seo_fields from './20261128_183714_add_privacy_terms_seo_fields';
import * as migration_20261130_120000_add_map_link_social_icon from './20261130_120000_add_map_link_social_icon';
import * as migration_20261203_152038_add_testimonials from './20261203_152038_add_testimonials';
import * as migration_20261217_101750_add_careers from './20261217_101750_add_careers';
import * as migration_20261217_105632_career_description_richtext from './20261217_105632_career_description_richtext';
import * as migration_20261218_120000_add_career_status from './20261218_120000_add_career_status';

export const migrations = [
  {
    up: migration_20261122_175444.up,
    down: migration_20261122_175444.down,
    name: '20261122_175444',
  },
  {
    up: migration_20261123_120000.up,
    down: migration_20261123_120000.down,
    name: '20261123_120000',
  },
  {
    up: migration_20261123_130000.up,
    down: migration_20261123_130000.down,
    name: '20261123_130000',
  },
  {
    up: migration_20261126_153218_add_404_site_settings_fields.up,
    down: migration_20261126_153218_add_404_site_settings_fields.down,
    name: '20261126_153218_add_404_site_settings_fields',
  },
  {
    up: migration_20261128_180524_add_page_specific_seo_fields.up,
    down: migration_20261128_180524_add_page_specific_seo_fields.down,
    name: '20261128_180524_add_page_specific_seo_fields',
  },
  {
    up: migration_20261128_183714_add_privacy_terms_seo_fields.up,
    down: migration_20261128_183714_add_privacy_terms_seo_fields.down,
    name: '20261128_183714_add_privacy_terms_seo_fields',
  },
  {
    up: migration_20261130_120000_add_map_link_social_icon.up,
    down: migration_20261130_120000_add_map_link_social_icon.down,
    name: '20261130_120000_add_map_link_social_icon',
  },
  {
    up: migration_20261203_152038_add_testimonials.up,
    down: migration_20261203_152038_add_testimonials.down,
    name: '20261203_152038_add_testimonials',
  },
  {
    up: migration_20261217_101750_add_careers.up,
    down: migration_20261217_101750_add_careers.down,
    name: '20261217_101750_add_careers',
  },
  {
    up: migration_20261217_105632_career_description_richtext.up,
    down: migration_20261217_105632_career_description_richtext.down,
    name: '20261217_105632_career_description_richtext'
  },
  {
    up: migration_20261218_120000_add_career_status.up,
    down: migration_20261218_120000_add_career_status.down,
    name: '20261218_120000_add_career_status',
  },
];

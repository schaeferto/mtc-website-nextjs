import * as migration_20260514_133136 from './20260514_133136';
import * as migration_20260531_183357_league_content from './20260531_183357_league_content';
import * as migration_20260603_222457_news from './20260603_222457_news';
import * as migration_20260605_174133_news_media_focal_point from './20260605_174133_news_media_focal_point';
import * as migration_20261005_103220_payload_3_90_upgrade from './20261005_103220_payload_3_90_upgrade';
import * as migration_20261229_124245_training_registration_count from './20261229_124245_training_registration_count';

export const migrations = [
  {
    up: migration_20260514_133136.up,
    down: migration_20260514_133136.down,
    name: '20260514_133136',
  },
  {
    up: migration_20260531_183357_league_content.up,
    down: migration_20260531_183357_league_content.down,
    name: '20260531_183357_league_content',
  },
  {
    up: migration_20260603_222457_news.up,
    down: migration_20260603_222457_news.down,
    name: '20260603_222457_news',
  },
  {
    up: migration_20260605_174133_news_media_focal_point.up,
    down: migration_20260605_174133_news_media_focal_point.down,
    name: '20260605_174133_news_media_focal_point',
  },
  {
    up: migration_20261005_103220_payload_3_90_upgrade.up,
    down: migration_20261005_103220_payload_3_90_upgrade.down,
    name: '20261005_103220_payload_3_90_upgrade',
  },
  {
    up: migration_20261229_124245_training_registration_count.up,
    down: migration_20261229_124245_training_registration_count.down,
    name: '20261229_124245_training_registration_count'
  },
];

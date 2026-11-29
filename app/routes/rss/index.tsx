import { createRoute } from "honox/factory";
import generatedRssFeed from '../../components/feature/blogs/rss/feed';

const feeds = async () => await generatedRssFeed();

export default createRoute(
  async (c) => {
    const rssFeed = await feeds();
    return c.body(rssFeed, 200, { "Content-Type": "application/rss+xml" });
  }
);

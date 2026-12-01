import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageFrame } from "@/components/academy-ui";
import { FeatureHeading, FeatureNav, featureHead } from "@/components/feature-ui";
import { SampleLoginChoices, useSampleLearner } from "@/components/sample-learner";
import { communityTopics, sampleDiscussions } from "@/lib/academy-features";
export const Route = createFileRoute("/community")({
  head: () =>
    featureHead(
      "Learning community",
      "Explore sample conversations about agriculture, sustainability and business skills.",
    ),
  component: Community,
});
function Community() {
  const { learner } = useSampleLearner();
  const [discussions, setDiscussions] = useState(sampleDiscussions);
  const [filter, setFilter] = useState("All topics");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("Agriculture");
  const [replyId, setReplyId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState("");
  const visible = discussions.filter(
    (item) =>
      (filter === "All topics" || item.category === filter) &&
      `${item.title} ${item.body}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <PageFrame>
      <FeatureNav />
      <section className="academy-feature wrap">
        <FeatureHeading
          title="Good questions grow here."
          copy="Sample community conversations · Posts and replies are illustrative and aren't saved."
        />
        <div className="feature-actions">
          {communityTopics.map((topic) => (
            <Button
              variant={filter === topic ? "secondary" : "ghost"}
              aria-pressed={filter === topic}
              key={topic}
              onClick={() => setFilter(topic)}
            >
              {topic}
            </Button>
          ))}
        </div>
        <Input
          className="max-w-lg mb-5"
          aria-label="Search discussions"
          placeholder="Search conversations"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="community-layout">
          <section aria-label="Discussions">
            {visible.map((item) => (
              <article className="discussion" key={item.id}>
                <span className="discussion-meta">
                  {item.category} · {item.author}
                </span>
                <h2>{item.title}</h2>
                <p>{item.body}</p>
                {item.replies.map((response, index) => (
                  <div className="reply" key={index}>
                    <strong>{response.author}</strong>
                    <p>{response.body}</p>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setReplyId(replyId === item.id ? null : item.id);
                    setReply("");
                  }}
                >
                  <MessageCircle size={15} /> {item.replies.length} replies · Reply
                </Button>
                {replyId === item.id &&
                  (learner ? (
                    <form
                      className="reply-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (!reply.trim()) return;
                        setDiscussions(
                          discussions.map((entry) =>
                            entry.id === item.id
                              ? {
                                  ...entry,
                                  replies: [
                                    ...entry.replies,
                                    { author: `Sample ${learner.name}`, body: reply.trim() },
                                  ],
                                }
                              : entry,
                          ),
                        );
                        setReply("");
                        setReplyId(null);
                        setStatus("Sample reply added. It isn't saved.");
                      }}
                    >
                      <Input
                        aria-label="Your reply"
                        required
                        value={reply}
                        onChange={(event) => setReply(event.target.value)}
                        placeholder="Add a sample reply"
                      />
                      <Button type="submit" size="icon" aria-label="Send reply">
                        <Send size={16} />
                      </Button>
                    </form>
                  ) : (
                    <div className="mt-4">
                      <p>Choose a sample learner to reply.</p>
                      <SampleLoginChoices />
                    </div>
                  ))}
              </article>
            ))}
            {!visible.length && <p className="feature-note">No conversations match your search.</p>}
          </section>
          <aside className="community-compose">
            <h2>Start a conversation</h2>
            {learner ? (
              <form
                className="feature-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!title.trim() || !body.trim()) return;
                  setDiscussions([
                    {
                      id: crypto.randomUUID(),
                      author: `Sample ${learner.name}`,
                      category,
                      title: title.trim(),
                      body: body.trim(),
                      replies: [],
                    },
                    ...discussions,
                  ]);
                  setTitle("");
                  setBody("");
                  setFilter("All topics");
                  setSearch("");
                  setStatus("Sample conversation added. It isn't saved.");
                }}
              >
                <label htmlFor="discussion-category">Topic</label>
                <select
                  id="discussion-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  {communityTopics.slice(1).map((topic) => (
                    <option key={topic}>{topic}</option>
                  ))}
                </select>
                <label htmlFor="discussion-title">Title</label>
                <Input
                  id="discussion-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  maxLength={140}
                />
                <label htmlFor="discussion-body">Your question</label>
                <textarea
                  id="discussion-body"
                  rows={5}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  required
                />
                <Button type="submit">
                  <Send size={15} /> Post sample conversation
                </Button>
              </form>
            ) : (
              <>
                <p className="feature-note mb-4">Choose a sample learner to join in.</p>
                <SampleLoginChoices />
              </>
            )}
            <p role="status" className="feature-note mt-4">
              {status}
            </p>
          </aside>
        </div>
      </section>
    </PageFrame>
  );
}

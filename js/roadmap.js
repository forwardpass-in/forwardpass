const ROADMAP_MODULES = [
  {
    id: "mod-0",
    number: "Module 00",
    track: "foundations",
    level: "Prerequisites",
    title: "Math & Python Foundations",
    description:
      "Build the mathematical and programming bedrock required for modern AI: probability, linear algebra, dimensionality reduction, and scientific Python.",
    topics: ["Statistics & Probability", "Linear Algebra", "PCA & Dimensionality", "NumPy & Pandas", "Matplotlib"],
    quizKeys: [],
    links: [
      { label: "Study Resources", href: "resources.html?q=Pre-requisites", primary: true },
      { label: "Python Course Series", href: "resources.html?type=courses&q=Python", primary: false }
    ]
  },
  {
    id: "mod-1",
    number: "Module 01",
    track: "foundations",
    level: "Core ML",
    title: "Foundations of Classical Machine Learning",
    description:
      "Master supervised and unsupervised learning algorithms, feature engineering, model evaluation metrics, and hyperparameter optimization.",
    topics: ["Logistic Regression", "SVM & k-NN", "Decision Trees & XGBoost", "k-Means & PCA", "Isolation Forest", "GridSearchCV & ROC"],
    quizKeys: [],
    links: [
      { label: "ML Study Notes", href: "resources.html?q=Classical%20ML", primary: true },
      { label: "Colab Notebooks", href: "resources.html?type=workspace&q=Foundations", primary: false }
    ]
  },
  {
    id: "mod-2",
    number: "Module 02",
    track: "deep-learning",
    level: "Deep Learning",
    title: "Neural Networks, MLPs & Optimization",
    description:
      "Understand perceptrons, multi-layer perceptrons, non-linear activation functions, backpropagation, and gradient descent variants.",
    topics: ["Perceptron", "MLP Architecture", "ReLU / Sigmoid / Tanh", "Backpropagation", "Gradient Descent & Adam"],
    quizKeys: ["1", "2", "3", "4"],
    links: [
      { label: "Practice Quizzes (1–4)", href: "quizzes.html?filter=mlp", primary: true },
      { label: "DL Resources", href: "resources.html?q=Deep%20Learning", primary: false },
      { label: "Colab Labs", href: "resources.html?type=workspace&q=Deeplearning", primary: false }
    ]
  },
  {
    id: "mod-3",
    number: "Module 03",
    track: "deep-learning",
    level: "Sequence Models",
    title: "Sequence Modeling: RNNs, LSTMs & Attention",
    description:
      "Explore sequential data modeling, vanishing gradients, gated recurrent architectures, Seq2Seq, and the emergence of attention mechanisms.",
    topics: ["RNN & BPTT", "LSTM & GRU", "Encoder-Decoder", "Bahdanau Attention", "Luong Attention"],
    quizKeys: ["5", "6", "7"],
    links: [
      { label: "Practice Quizzes (5–7)", href: "quizzes.html?filter=rnn", primary: true },
      { label: "NLP Notes", href: "resources.html?q=Attention", primary: false }
    ]
  },
  {
    id: "mod-4",
    number: "Module 04",
    track: "llms",
    level: "Generative AI",
    title: "Transformers & Large Language Models",
    description:
      "Deep dive into self-attention, multi-head attention, positional encodings, pretraining objectives, tokenization, and LLM quantization.",
    topics: ["Self-Attention", "Multi-Head Attention", "Positional Encoding", "GPT & BERT", "LLM Pretraining", "Quantization"],
    quizKeys: ["8", "9"],
    links: [
      { label: "Transformer Quizzes (8–9)", href: "quizzes.html?filter=transformers", primary: true },
      { label: "Karpathy LLM Series", href: "resources.html?type=courses&q=Karpathy", primary: false },
      { label: "Colab Labs", href: "resources.html?type=workspace&q=NLP", primary: false }
    ]
  },
  {
    id: "mod-5",
    number: "Module 05",
    track: "llms",
    level: "Applied GenAI",
    title: "RAG, Vector Databases & Embeddings",
    description:
      "Architect retrieval-augmented generation pipelines with semantic chunking, similarity search, hybrid retrieval, and evaluation.",
    topics: ["Text Embeddings", "Chunking Strategies", "Vector Databases", "Similarity Math", "RAG Evaluation"],
    quizKeys: [],
    links: [
      { label: "RAG & Vector DB Notes", href: "resources.html?q=RAG", primary: true },
      { label: "GenAI Learning Path", href: "resources.html?type=courses&q=Gen%20AI", primary: false }
    ]
  },
  {
    id: "mod-6",
    number: "Module 06",
    track: "agents",
    level: "Agentic Systems",
    title: "Agentic AI & Multi-Agent Orchestration",
    description:
      "Design autonomous tool-using agents, planning loops, memory systems, and multi-agent swarm architectures for complex reasoning tasks.",
    topics: ["Tool Calling", "ReAct & Planning", "Multi-Agent Swarms", "Orchestration", "Agentic RAG"],
    quizKeys: [],
    links: [
      { label: "Agentic AI Appendix", href: "resources.html?q=Agentic", primary: true },
      { label: "Code Projects", href: "resources.html?type=workspace&q=Projects", primary: false }
    ]
  },
  {
    id: "mod-7",
    number: "Module 07",
    track: "agents",
    level: "Production",
    title: "MLOps, Explainability & Capstone Projects",
    description:
      "Ship reliable AI systems to production with model serving, monitoring, SHAP/LIME explainability, and end-to-end capstone architectures.",
    topics: ["MLOps & Deployment", "Model Explainability", "AutoML & Tuning", "Audio & Vision", "End-to-End Projects"],
    quizKeys: [],
    links: [
      { label: "Explore Projects", href: "resources.html?type=workspace&q=Projects", primary: true },
      { label: "MLOps Resources", href: "resources.html?q=MLOps", primary: false }
    ]
  }
];

class RoadmapApp {
  constructor(database) {
    this.database = database;
    this.activeTrack = "all";
    this.searchQuery = "";
    this.gridEl = document.getElementById("roadmap-grid");
    this.searchInput = document.getElementById("roadmap-search");
  }

  init() {
    new ViewCounter(this.database, "portal_views/main", "visited_portal_main", "portal-visitor-count").track();
    this.database.ref("portal_downloads/main/total").on("value", (snap) => {
      const el = document.getElementById("portal-download-count");
      if (el) el.innerText = snap.val() || 0;
    });

    this.bindControls();
    this.renderRoadmap();

    document.addEventListener("auth-resolved", async () => {
      if (!window.authManager || !window.authManager.userProfile) {
        window.location.replace("workshops.html");
        return;
      }
      this.renderRoadmap();
      this.updateHeroUserStats();
      const settings = await window.authManager.fetchSettings();
      window.authManager.injectDiscordPromo(settings);
    });

    document.addEventListener("scores-updated", () => {
      this.renderRoadmap();
      this.updateHeroUserStats();
    });
  }

  async openSettingsModal() {
    const modal = document.getElementById("settings-modal");
    if (!modal || !window.authManager) return;
    const settings = await window.authManager.fetchSettings();

    document.getElementById("cms-quiz-access").value = settings.QUIZ_ACCESS_LEVEL || "unrestricted";
    document.getElementById("cms-res-access").value = settings.RESOURCES_ACCESS_LEVEL || "unrestricted";
    document.getElementById("cms-discord-show").value = settings.show_discord_promo === true ? "true" : "false";
    document.getElementById("cms-discord-link1").value = settings.discord_link1_join || "https://discord.com";
    document.getElementById("cms-discord-link2").value = settings.discord_link2_channel || "https://discord.com";

    modal.style.display = "flex";
  }

  async saveSettings() {
    const quizAccess = document.getElementById("cms-quiz-access").value;
    const resAccess = document.getElementById("cms-res-access").value;
    const showDiscord = document.getElementById("cms-discord-show").value === "true";
    const link1 = document.getElementById("cms-discord-link1").value.trim();
    const link2 = document.getElementById("cms-discord-link2").value.trim();

    try {
      await this.database.ref("settings").update({
        QUIZ_ACCESS_LEVEL: quizAccess,
        RESOURCES_ACCESS_LEVEL: resAccess,
        show_discord_promo: showDiscord,
        discord_link1_join: link1,
        discord_link2_channel: link2
      });
      alert("Portal Settings updated successfully!");
      document.getElementById("settings-modal").style.display = "none";
    } catch (e) {
      alert("Error saving settings: " + e.message);
    }
  }

  bindControls() {
    document.querySelectorAll(".filter-pill[data-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-pill[data-track]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.activeTrack = btn.dataset.track;
        this.renderRoadmap();
      });
    });

    if (this.searchInput) {
      this.searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this.renderRoadmap();
      });
    }
  }

  updateHeroUserStats() {
    const pill = document.getElementById("user-progress-pill");
    if (!pill || !window.authManager || !window.authManager.userProfile) {
      if (pill) pill.style.display = "none";
      return;
    }
    const scores = window.authManager.userScores || {};
    const completedCount = Object.keys(scores).length;
    pill.style.display = "inline";
    pill.innerHTML = ` &nbsp;|&nbsp; QZ: <strong>${completedCount}/9</strong>`;
  }

  _getModuleProgressHTML(quizKeys) {
    if (!quizKeys || quizKeys.length === 0) return "";
    if (!window.authManager || !window.authManager.userProfile) {
      return `
        <div class="module-progress-bar">
          <span>Includes <strong>${quizKeys.length}</strong> interactive quizzes</span>
          <a href="quiz.html?quiz_key=${quizKeys[0]}" class="nav-link" style="font-size:12px;">Start Quiz ${quizKeys[0]} →</a>
        </div>`;
    }

    const scores = window.authManager.userScores || {};
    let attempted = 0;
    let totalScore = 0;
    let totalQuestions = 0;

    quizKeys.forEach((k) => {
      const s = scores[k];
      if (s !== undefined) {
        attempted++;
        if (typeof s === "object") {
          totalScore += s.score || 0;
          totalQuestions += s.total || 0;
        }
      }
    });

    if (attempted === 0) {
      return `
        <div class="module-progress-bar">
          <span><strong>0 / ${quizKeys.length}</strong> quizzes completed</span>
          <a href="quiz.html?quiz_key=${quizKeys[0]}" class="nav-link" style="font-size:12px;">Start Quiz ${quizKeys[0]} →</a>
        </div>`;
    }

    const pct = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
    return `
      <div class="module-progress-bar">
        <span>Progress: <strong>${attempted} / ${quizKeys.length} quizzes</strong></span>
        <span>Avg Score: <strong>${pct}%</strong></span>
      </div>`;
  }

  renderRoadmap() {
    if (!this.gridEl) return;

    const filtered = ROADMAP_MODULES.filter((mod) => {
      const matchesTrack = this.activeTrack === "all" || mod.track === this.activeTrack;
      if (!matchesTrack) return false;
      if (!this.searchQuery) return true;
      const haystack = `${mod.title} ${mod.description} ${mod.level} ${mod.topics.join(" ")}`.toLowerCase();
      return haystack.includes(this.searchQuery);
    });

    if (filtered.length === 0) {
      this.gridEl.innerHTML = `<div class="glass-card empty-roadmap"><p>No modules match "<strong>${this.searchQuery}</strong>". Try clearing your search filter.</p></div>`;
      return;
    }

    this.gridEl.innerHTML = filtered
      .map((mod) => {
        const topicsHtml = mod.topics.map((t) => `<span class="topic-chip">${t}</span>`).join("");
        const progressHtml = this._getModuleProgressHTML(mod.quizKeys);
        const actionsHtml = mod.links
          .map(
            (l) =>
              `<a href="${l.href}" class="btn ${l.primary ? "btn-primary" : "btn-secondary"} btn-small">${l.label}</a>`
          )
          .join("");

        return `
          <article class="module-card">
            <div class="module-top">
              <span class="module-number">${mod.number}</span>
              <span class="module-level">${mod.level}</span>
            </div>
            <h3 class="module-title">${mod.title}</h3>
            <p class="module-desc">${mod.description}</p>
            <div class="topic-chips">${topicsHtml}</div>
            ${progressHtml}
            <div class="module-actions">${actionsHtml}</div>
          </article>
        `;
      })
      .join("");
  }
}

bootstrapApp(RoadmapApp, (app) => {
  window.roadmapApp = app;
});

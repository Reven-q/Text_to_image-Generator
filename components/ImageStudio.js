"use client";

import { useEffect, useMemo, useState } from "react";
import puter from "@heyputer/puter.js";

const starterPrompts = [
  "A cinematic portrait of a tiger astronaut standing on Mars at sunrise",
  "A cozy treehouse cafe in monsoon weather, watercolor illustration",
  "A futuristic sneaker product shot on a glass pedestal, studio lighting"
];

const modelOptions = [
  { value: "gpt-image-1-mini", label: "GPT Image 1 Mini" },
  { value: "gpt-image-1.5", label: "GPT Image 1.5" },
  { value: "dall-e-3", label: "DALL-E 3" }
];

const qualityOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" }
];

function formatTimestamp(value) {
  if (!value) {
    return "Just now";
  }

  return new Date(value).toLocaleString();
}

export default function ImageStudio() {
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [prompt, setPrompt] = useState(starterPrompts[0]);
  const [model, setModel] = useState(modelOptions[0].value);
  const [quality, setQuality] = useState(qualityOptions[1].value);
  const [useTestMode, setUseTestMode] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [activityLogs, setActivityLogs] = useState([]);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [authError, setAuthError] = useState("");
  const [generatorError, setGeneratorError] = useState("");
  const [images, setImages] = useState([]);

  useEffect(() => {
    loadSession();
  }, []);

  async function loadSession() {
    setIsAuthLoading(true);

    try {
      const response = await fetch("/api/auth/session", {
        method: "GET",
        credentials: "include",
        cache: "no-store"
      });
      const data = await response.json();
      setCurrentUser(data.user);
      setActivityLogs(data.logs || []);
      setImages(data.generations || []);
    } catch {
      setCurrentUser(null);
      setActivityLogs([]);
      setImages([]);
    } finally {
      setIsAuthLoading(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setAuthError("");
    setIsAuthSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, password })
      });
      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.error || "Registration failed.");
        return;
      }

      setCurrentUser(data.user);
      setName("");
      setEmail("");
      setPassword("");
      await loadSession();
    } catch {
      setAuthError("Registration failed. Please try again.");
    } finally {
      setIsAuthSubmitting(false);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setAuthError("");
    setIsAuthSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.error || "Login failed.");
        return;
      }

      setCurrentUser(data.user);
      setEmail("");
      setPassword("");
      await loadSession();
    } catch {
      setAuthError("Login failed. Please try again.");
    } finally {
      setIsAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    setAuthError("");
    setIsAuthSubmitting(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });
      setCurrentUser(null);
      setActivityLogs([]);
      setImages([]);
      setUseTestMode(true);
    } catch {
      setAuthError("Logout failed. Please try again.");
    } finally {
      setIsAuthSubmitting(false);
    }
  }

  async function handleGenerate(event) {
    event.preventDefault();

    if (!currentUser) {
      setGeneratorError("Sign in to your app account before generating images.");
      return;
    }

    if (!prompt.trim()) {
      setGeneratorError("Write a prompt first so the generator knows what to create.");
      return;
    }

    setIsGenerating(true);
    setGeneratorError("");

    try {
      const imageElement = useTestMode
        ? await puter.ai.txt2img(prompt.trim(), true)
        : await puter.ai.txt2img(prompt.trim(), {
            model,
            quality
          });

      const response = await fetch("/api/generations", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          imageUrl: imageElement.src,
          model: useTestMode ? "test mode" : `${model} / ${quality}`
        })
      });
      const data = await response.json();

      if (!response.ok) {
        setGeneratorError(data.error || "Failed to save generation.");
        return;
      }

      setImages((currentImages) => [data.generation, ...currentImages]);
      await loadSession();
    } catch (generationError) {
      setGeneratorError(
        generationError?.message ||
          "Image generation failed. Puter may still ask the user to authenticate when real cloud generation is used."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  const visibleImages = useMemo(() => {
    if (!currentUser) {
      return [];
    }

    return images;
  }, [currentUser, images]);

  return (
    <main className="shell">
      <section className="heroPanel">
        <div className="heroCopy">
          <p className="eyebrow">Next.js + Puter.js</p>
          <h1>Turn text prompts into images with your own app login.</h1>
          <p className="lede">
            This version uses an in-app account system for signup, login, and user
            activity logs. The UI no longer exposes Puter account controls.
          </p>
        </div>

        <div className="statusPanel">
          <span className={`statusBadge ${currentUser ? "live" : "idle"}`}>
            {isAuthLoading
              ? "Checking session"
              : currentUser
                ? `Signed in as ${currentUser.name}`
                : "No app user signed in"}
          </span>

          <div className="authCard">
            {currentUser ? (
              <>
                <div className="userMeta">
                  <strong>{currentUser.name}</strong>
                  <span>{currentUser.email}</span>
                  <span>Your app session is active.</span>
                </div>

                <div className="authActions">
                  <button
                    type="button"
                    className="outlineButton"
                    onClick={handleLogout}
                    disabled={isAuthSubmitting}
                  >
                    Log Out
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="authTabs">
                  <button
                    type="button"
                    className={`tabButton ${authMode === "login" ? "active" : ""}`}
                    onClick={() => setAuthMode("login")}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    className={`tabButton ${authMode === "register" ? "active" : ""}`}
                    onClick={() => setAuthMode("register")}
                  >
                    Register
                  </button>
                </div>

                <form
                  className="authForm"
                  onSubmit={authMode === "login" ? handleLogin : handleRegister}
                >
                  {authMode === "register" ? (
                    <label className="fieldLabel">
                      Name
                      <input
                        className="textInput"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Your name"
                        disabled={isAuthSubmitting}
                      />
                    </label>
                  ) : null}

                  <label className="fieldLabel">
                    Email
                    <input
                      className="textInput"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      disabled={isAuthSubmitting}
                    />
                  </label>

                  <label className="fieldLabel">
                    Password
                    <input
                      className="textInput"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Choose a password"
                      disabled={isAuthSubmitting}
                    />
                  </label>

                  {authError ? <p className="errorText">{authError}</p> : null}

                  <button type="submit" className="ghostButton" disabled={isAuthSubmitting}>
                    {isAuthSubmitting
                      ? "Please wait..."
                      : authMode === "login"
                        ? "Log In"
                        : "Create Account"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="workspace">
        <form className="composerCard" onSubmit={handleGenerate}>
          <label className="fieldLabel" htmlFor="prompt">
            Prompt
          </label>
          <textarea
            id="prompt"
            className="promptInput"
            rows="6"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Describe the image you want to generate..."
          />

          <div className="presetRow">
            {starterPrompts.map((starterPrompt) => (
              <button
                key={starterPrompt}
                type="button"
                className="chip"
                onClick={() => setPrompt(starterPrompt)}
              >
                Use Prompt
              </button>
            ))}
          </div>

          <div className="controlGrid">
            <label className="fieldLabel">
              Model
              <select
                className="selectInput"
                value={model}
                onChange={(event) => setModel(event.target.value)}
                disabled={useTestMode}
              >
                {modelOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="fieldLabel">
              Quality
              <select
                className="selectInput"
                value={quality}
                onChange={(event) => setQuality(event.target.value)}
                disabled={useTestMode}
              >
                {qualityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="toggleRow">
            <input
              type="checkbox"
              checked={useTestMode}
              onChange={(event) => setUseTestMode(event.target.checked)}
            />
            <span>
              Use Puter test mode
              <small>
                Your app handles login, but Puter may still prompt during real cloud
                generations because the images are created on Puter&apos;s service.
              </small>
            </span>
          </label>

          {generatorError ? <p className="errorText">{generatorError}</p> : null}

          <div className="actionRow">
            <button type="submit" className="primaryButton" disabled={isGenerating || !currentUser}>
              {isGenerating ? "Generating..." : "Generate Image"}
            </button>
            <p className="helperText">
              {currentUser
                ? "Your own app login is required before someone can generate images here."
                : "Create an account or log in to unlock the generator."}
            </p>
          </div>
        </form>

        <section className="galleryCard">
          <div className="galleryHeader">
            <div>
              <p className="eyebrow">Workspace</p>
              <h2>Your outputs and user logs</h2>
            </div>
            <span className="imageCount">{visibleImages.length} image(s)</span>
          </div>

          <div className="dashboardGrid">
            <section className="panelBlock">
              {visibleImages.length === 0 ? (
                <div className="emptyState compact">
                  <p>No images yet.</p>
                  <span>Your generated images will appear here after login.</span>
                </div>
              ) : (
                <div className="galleryGrid">
                  {visibleImages.map((image) => (
                    <article key={image.id} className="imageCard">
                      <img
                        src={image.imageUrl || image.src}
                        alt={image.prompt}
                        className="resultImage"
                      />
                      <div className="imageMeta">
                        <p>{image.prompt}</p>
                        <span>{image.model}</span>
                        <span>{formatTimestamp(image.createdAt)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <aside className="logsPanel">
              <p className="eyebrow">User Logs</p>
              {activityLogs.length === 0 ? (
                <p className="helperText">Account and generation activity will show up here.</p>
              ) : (
                <div className="logList">
                  {activityLogs.map((log) => (
                    <article key={log.id} className="logItem">
                      <strong>{log.message}</strong>
                      <span>{formatTimestamp(log.createdAt)}</span>
                    </article>
                  ))}
                </div>
              )}
            </aside>
          </div>
        </section>
      </section>
    </main>
  );
}

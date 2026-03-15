import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [mode, setMode] = useState("welcome"); 
  // modes: welcome, login, register, feed

  // ---------------- Auth ----------------

  const login = async () => {
    try {
      const res = await axios.post("http://localhost:3000/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setMode("feed");
    } catch {
      alert("Login failed");
    }
  };

  const register = async () => {
    try {
      await axios.post("http://localhost:3000/auth/register", {
        username: email.split("@")[0],
        email,
        password,
      });

      alert("Account created. Please log in.");
      setMode("login");
    } catch {
      alert("Registration failed");
    }
  };

  // ---------------- Feed ----------------

  const fetchFeed = async () => {
    try {
      const res = await axios.get("http://localhost:3000/feed", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:3000/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const followUser = async (userId) => {
    try {
      await axios.post(
        `http://localhost:3000/follow/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchFeed();
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- Post Upload ----------------

  const createPost = async () => {
    try {
      const res = await axios.get("http://localhost:3000/upload-url", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const { uploadUrl, imageUrl } = res.data;

      await axios.put(uploadUrl, file, {
        headers: { "Content-Type": file.type },
      });

      await axios.post(
        "http://localhost:3000/posts",
        { imageUrl, caption },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Post created");
      setCaption("");
      setFile(null);
      fetchFeed();
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  useEffect(() => {
    if (token) {
      fetchFeed();
      fetchUsers();
    }
  }, [token]);

  // ---------------- Welcome / Auth Screens ----------------

  if (!token) {
    if (mode === "welcome") {
      return (
        <div
          style={{
            height: "100vh",
            background: "linear-gradient(135deg, #667eea, #764ba2)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontFamily: "Poppins, sans-serif",
          }}
        >
          <h1 style={{ fontSize: 48, marginBottom: 10 }}>
            PhotoSphere
          </h1>
          <p style={{ marginBottom: 30 }}>
            Share your moments with the world
          </p>

          <button
            style={{
              padding: "10px 20px",
              margin: 10,
              backgroundColor: "white",
              color: "#333",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontWeight: "bold",
            }}
            onClick={() => setMode("login")}
          >
            Login
          </button>

          <button
            style={{
              padding: "10px 20px",
              margin: 10,
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontWeight: "bold",
            }}
            onClick={() => setMode("register")}
          >
            Create Account
          </button>
        </div>
      );
    }

    if (mode === "login") {
      return (
        <div style={{ padding: 40 }}>
          <h2>Login</h2>

          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <br /><br />

          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <br /><br />

          <button onClick={login}>Login</button>
          <br /><br />
          <button onClick={() => setMode("welcome")}>
            Back
          </button>
        </div>
      );
    }

    if (mode === "register") {
      return (
        <div style={{ padding: 40 }}>
          <h2>Create Account</h2>

          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <br /><br />

          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <br /><br />

          <button onClick={register}>Register</button>
          <br /><br />
          <button onClick={() => setMode("welcome")}>
            Back
          </button>
        </div>
      );
    }
  }

  // ---------------- Feed View (Logged In) ----------------

  return (
    <div style={{ maxWidth: 700, margin: "40px auto" }}>
      <h2>Your Feed</h2>

      <button
        onClick={() => {
          localStorage.removeItem("token");
          setToken("");
          setMode("welcome");
        }}
      >
        Logout
      </button>

      <h3>Create Post</h3>
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />
      <br /><br />
      <input
        placeholder="Caption"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
      />
      <br /><br />
      <button onClick={createPost}>Upload</button>

      <h3>Users</h3>
      {users.map((user) => (
        <div key={user._id}>
          {user.username}
          <button onClick={() => followUser(user._id)}>
            Follow
          </button>
        </div>
      ))}

      <h3>Posts</h3>
      {posts.map((post) => (
        <div key={post._id}>
          <img
            src={post.imageUrl}
            alt="post"
            style={{ width: 300 }}
          />
          <p>{post.caption}</p>
        </div>
      ))}
    </div>
  );
}

export default App;

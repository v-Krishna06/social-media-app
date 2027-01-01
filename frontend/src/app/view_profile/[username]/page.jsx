"use client";
import DashboardLayout from "@/layout/DashboardLayout/page";
import UserLayout from "@/layout/UserLayout/page";
import React, { Suspense, useEffect, useState } from "react";
import styles from "./index.module.css";
import { useDispatch, useSelector } from "react-redux";
import { getAllPosts } from "@/config/redux/action/postAction/page";
import { useParams } from "next/navigation";
import {
  getAllUsers,
  getConnectionsRequest,
  getMyConnectionRequests,
  sendConnectionRequest,
} from "@/config/redux/action/authAction/page";
import { BASE_URL, clientServer } from "@/config/page";

function ViewProfileContent({ userProfile }) {
  const params = useParams();
  const postReducer = useSelector((state) => state.post);
  const dispatch = useDispatch();
  const authState = useSelector((state) => state.auth);

  const [isCurrentUserInConnection, setIsCurrentUserInConnection] =
    useState(false);
  const [isConnectionNull, setIsConnectionNull] = useState(true);
  const [isRequestSent, setIsRequestSent] = useState(false);
  const [profile, setProfile] = useState(userProfile ?? null);

  const getUsersPost = async () => {
    const token = localStorage.getItem("token");
    await dispatch(getAllPosts());
    if (token) {
      await dispatch(getConnectionsRequest({ token }));
      await dispatch(getMyConnectionRequests({ token }));
    }
  };

  useEffect(() => {
    const username = params?.username;
    if (!username) return;

    const users = authState?.all_users ?? [];
    const matched = users.find((item) => item?.userId?.username === username);

    if (matched) {
      setProfile(matched);
    } else if (!authState?.all_profiles_fetched) {
      dispatch(getAllUsers());
    }
  }, [
    params?.username,
    authState?.all_users,
    authState?.all_profiles_fetched,
    dispatch,
  ]);

  useEffect(() => {
    const targetUserId = profile?.userId?._id;
    const rawConnections = authState?.connections;
    const connections = Array.isArray(rawConnections)
      ? rawConnections
      : Array.isArray(rawConnections?.connections)
        ? rawConnections.connections
        : [];

    console.log(connections, targetUserId);
    if (!targetUserId) return;

    if (
      connections.some(
        (user) =>
          String(user?.connectionId?._id ?? user?.connectionId) ===
          String(targetUserId),
      )
    ) {
      setIsCurrentUserInConnection(true);
      const matched = connections.find(
        (user) =>
          String(user?.connectionId?._id ?? user?.connectionId) ===
          String(targetUserId),
      );
      if (
        matched?.status_accepted === false ||
        matched?.status_accepted === true
      ) {
        setIsConnectionNull(false);
      }
    }
    if (
      authState.connectionRequest.some(
        (user) => user?.userId?._id === profile?.userId?._id,
      )
    ) {
      setIsCurrentUserInConnection(true);

      if (
        authState.connectionRequest.find(
          (user) => user?.userId?._id === profile?.userId?._id,
        )?.status_accepted !== null
      ) {
        setIsConnectionNull(false);
      }
    }
  }, [
    authState?.connections,
    profile?.userId?._id,
    authState?.connectionRequest,
  ]);

  useEffect(() => {
    getUsersPost();
  }, []);
  const targetUsername = (params?.username ?? "").trim().toLowerCase();
  const targetUserId = profile?.userId?._id ? String(profile.userId._id) : "";

  const userPosts = React.useMemo(() => {
    const posts = Array.isArray(postReducer?.posts) ? postReducer.posts : [];
    if (!targetUsername && !targetUserId) return [];

    return posts.filter((post) => {
      const postUser = post?.userId;
      const postUsername =
        typeof postUser === "object"
          ? (postUser?.username ?? "").trim().toLowerCase()
          : "";
      const postUserId =
        typeof postUser === "string"
          ? postUser
          : postUser?._id
            ? String(postUser._id)
            : "";

      return (
        (targetUsername && postUsername === targetUsername) ||
        (targetUserId && postUserId === targetUserId)
      );
    });
  }, [postReducer?.posts, targetUsername, targetUserId]);

  const handleConnect = async () => {
    const token = localStorage.getItem("token");
    const targetId = profile?.userId?._id;
    if (!token || !targetId) return;

    const result = await dispatch(
      sendConnectionRequest({
        token,
        userId: targetId,
      }),
    );

    if (sendConnectionRequest.fulfilled.match(result)) {
      setIsRequestSent(true);
      await dispatch(getConnectionsRequest({ token }));
    }
  };
  const baseUrl = (clientServer.defaults.baseURL ?? "").replace(/\/+$/, "");
  const pic = profile?.userId?.profilePicture;
  const avatarSrc = pic
    ? /^https?:\/\//i.test(pic)
      ? pic
      : `${baseUrl}/${pic.replace(/^\/+/, "")}`
    : `${baseUrl}/uploads/default.jpg`;

  return (
    <UserLayout>
      <DashboardLayout>
        <div className={styles.container}>
          <div className={styles.backDropContainer}>
            <img
              className={styles.backDrop}
              src={avatarSrc}
              alt={profile?.userId?.name ?? "Profile backdrop"}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = `${baseUrl}/uploads/default.jpg`;
              }}
            />
          </div>

          <div className={styles.profileContainer__details}>
            <div style={{ display: "flex", gap: "0.7rem" }}>
              <div style={{ flex: "0.8" }}>
                <div
                  style={{
                    display: "flex",
                    width: "fit-content",
                    alignItems: "center",
                    gap: "1rem",
                  }}
                >
                  <h2>{profile?.userId?.name}</h2>
                  <p style={{ color: "grey" }}>@{profile?.userId?.username}</p>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1.2rem",
                  }}
                >
                  {isCurrentUserInConnection ? (
                    <button className={styles.connectedButton} disabled>
                      {isConnectionNull ? "Pending" : "Connected"}
                    </button>
                  ) : isRequestSent ? (
                    <button className={styles.connectedButton} disabled>
                      Connection Sent
                    </button>
                  ) : (
                    <button
                      onClick={handleConnect}
                      className={styles.connectBtn}
                    >
                      Connect
                    </button>
                  )}
                  <div
                    onClick={async () => {
                      const targetUserId = profile?.userId?._id;
                      if (!targetUserId) return;

                      const response = await clientServer.get(
                        `/user/download_resume?id=${targetUserId}`,
                      );
                      const fileName = response?.data?.message;
                      if (!fileName) return;

                      window.open(`${BASE_URL}/${fileName}`, "_blank");
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <svg
                      style={{ width: "1.2em" }}
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="size-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                      />
                    </svg>
                  </div>
                </div>
                <div>
                  <div style={{ marginTop: "0.5rem" }}>
                    <p>{profile?.bio || "No bio available."}</p>
                  </div>
                </div>
              </div>

              <div style={{ flex: "0.2" }}>
                <h3>Recent Activity ({userPosts.length})</h3>
                {userPosts.length === 0 ? (
                  <p style={{ color: "grey" }}>No posts yet.</p>
                ) : (
                  userPosts.map((post) => (
                    <div key={post._id} className={styles.postCard}>
                      <div className={styles.card}>
                        <div className={styles.card__profileContainer}>
                          {post.media ? (
                            <img
                              src={
                                /^https?:\/\//i.test(post.media)
                                  ? post.media
                                  : `${baseUrl}/${post.media.replace(/^\/+/, "")}`
                              }
                              alt={post.body || "Post media"}
                            />
                          ) : null}
                        </div>
                        <p>{post.body}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          <div className={styles.workHistory}>
            <h4>Work History</h4>

            <div className={styles.workHistoryContainer}>
              {profile?.pastWork?.length ? (
                profile.pastWork.map((work, index) => (
                  <div
                    key={work._id ?? index}
                    className={styles.workHistoryCard}
                  >
                    <p
                      style={{
                        fontWeight: "bold",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.8rem",
                      }}
                    >
                      {work.company} - {work.position}
                    </p>
                    <p>{work.years}</p>
                  </div>
                ))
              ) : (
                <p style={{ color: "grey" }}>No work history available.</p>
              )}
            </div>
          </div>
        </div>
      </DashboardLayout>
    </UserLayout>
  );
}
export default function ViewProfilePage(props) {
  return (
    <Suspense fallback={<div>Loading profile...</div>}>
      <ViewProfileContent {...props} />
    </Suspense>
  );
}

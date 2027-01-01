"use client";

import DashboardLayout from "@/layout/DashboardLayout/page";
import UserLayout from "@/layout/UserLayout/page";
import React, { useEffect } from "react";
import styles from "./index.module.css";
import { useDispatch, useSelector } from "react-redux";
import { getAllPosts } from "@/config/redux/action/postAction/page";
import { getAboutUser } from "@/config/redux/action/authAction/page";
import { clientServer } from "@/config/page";

export default function ProfilePage() {
  const dispatch = useDispatch();
  const authState = useSelector((state) => state.auth);
  const postReducer = useSelector((state) => state.post);

  const profile = authState.user;

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      dispatch(getAboutUser({ token }));
      dispatch(getAllPosts());
    }
  }, [dispatch]);

  const baseUrl = (clientServer.defaults.baseURL ?? "").replace(/\/+$/, "");

  const pic = profile?.userId?.profilePicture;

  const avatarSrc = pic
    ? /^https?:\/\//i.test(pic)
      ? pic
      : `${baseUrl}/${pic.replace(/^\/+/, "")}`
    : `${baseUrl}/uploads/default.jpg`;

  const userPosts = (
    Array.isArray(postReducer?.posts) ? postReducer.posts : []
  ).filter((post) => {
    const targetId = profile?.userId?._id;

    return (
      targetId && String(post?.userId?._id ?? post?.userId) === String(targetId)
    );
  });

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
                const fallback = `${baseUrl}/uploads/default.jpg`;

                if (e.currentTarget.src !== fallback) {
                  e.currentTarget.src = fallback;
                }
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

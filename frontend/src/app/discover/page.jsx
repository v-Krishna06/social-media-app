"use client";

import DashboardLayout from "@/layout/DashboardLayout/page";
import UserLayout from "@/layout/UserLayout/page";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllUsers } from "@/config/redux/action/authAction/page";
import styles from "./index.module.css";
import { BASE_URL } from "@/config/page";
import { useRouter } from "next/navigation";
export default function DicoverPage() {
  const authState = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!authState.all_profiles_fetched) {
      dispatch(getAllUsers());
    }
  }, [authState.all_profiles_fetched, dispatch]);
  const router = useRouter();
  return (
    <UserLayout>
      <DashboardLayout>
        <div>
          <h1>Discover</h1>
          <div className={styles.allUserProfile}>
            {authState.all_profiles_fetched &&
              (authState.all_users ?? [])
                .filter((user) => user?.userId)
                .map((user) => {
                  const baseUrl = (BASE_URL ?? "").replace(/\/+$/, "");
                  const pic = user.userId?.profilePicture;
                  const avatarSrc = pic
                    ? /^https?:\/\//i.test(pic)
                      ? pic
                      : `${baseUrl}/${pic.replace(/^\/+/, "")}`
                    : `${baseUrl}/uploads/default.jpg`;

                  return (
                    <div
                      onClick={() => {
                        if (user.userId?.username) {
                          router.push(`/view_profile/${user.userId.username}`);
                        }
                      }}
                      key={user._id}
                      className={styles.userCard}
                    >
                      <img
                        className={styles.userCard__image}
                        src={avatarSrc}
                        alt={user.userId?.name ?? "profile"}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = `${baseUrl}/uploads/default.jpg`;
                        }}
                      />
                      <div>
                        <h1>{user.userId?.name}</h1>
                        <p>{user.userId?.username}</p>
                      </div>
                    </div>
                  );
                })}
          </div>
        </div>
      </DashboardLayout>
    </UserLayout>
  );
}

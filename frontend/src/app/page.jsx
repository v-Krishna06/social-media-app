"use client";
import styles from "./page.module.css";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Inter } from "next/font/google";
import UserLayout from "@/layout/UserLayout/page";

const inter = Inter({ subsets: ["latin"] });

export default function Home() {
  const router = useRouter();

  return (
    <UserLayout>
      <div className="container">
        <div className={styles.mainContainer}>
          <div className={styles.mainContainer__left}>
            <p>Connect with Friends without Exaggeration</p>

            <p>A True social media platform, with stories no blufs !</p>

            <div
              onClick={() => router.push("/login")}
              className={styles.buttonJoin}
            >
              <p>Join Now</p>
            </div>
          </div>

          <div className={styles.mainContainer__right}>
            <img src="/images/homemain_connection.jpg" alt="Connections" />
          </div>
        </div>
      </div>
    </UserLayout>
  );
}

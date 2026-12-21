import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

export const createUserDocument = functions.auth
    .user()
    .onCreate(async (user) => {
      await db
          .collection("users")
          .doc(user.uid)
          .set(JSON.parse(JSON.stringify(user)));
    });

export const deletePostComments = functions.firestore
    .document("posts/{postId}")
    .onDelete(async (snap) => {
      const comments = await db
          .collection("comments")
          .where("postId", "==", snap.id)
          .get();

      // Batches are capped at 500 writes
      const docs = comments.docs;
      for (let i = 0; i < docs.length; i += 500) {
        const batch = db.batch();
        docs.slice(i, i + 500).forEach((doc) => batch.delete(doc.ref));
        await batch.commit();
      }
    });

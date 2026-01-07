import { account, databases, ID } from "@/appwrite/appwriteConfig";
import { conf } from "@/lib/conf";
import type { User, UserRole } from "@/lib/interface";
import { Query } from "appwrite";

export const authService = {
  async signUp(
  email: string,
  password: string,
  fullname: string,
  username: string,
  role: UserRole
): Promise<User> {
  try {
      // ✅ 1. Check if username already exists
    const existingUsers = await databases.listDocuments(
      conf.appwrite.databaseId,
      conf.appwrite.usersCollectionId,
      [
        Query.equal("username", username)
      ]
    );

    if (existingUsers.total > 0) {
      throw new Error("Username already taken. Please choose another.");
    }

    // 2. Create user
    const user = await account.create(
      ID.unique(),
      email,
      password,
      fullname
    );

    // 3. Immediately create session (VERY IMPORTANT)
    await account.createEmailPasswordSession(email, password);

    // 4. Create user document
    await databases.createDocument(
      conf.appwrite.databaseId,
      conf.appwrite.usersCollectionId,
      user.$id,
      {
        email,
        fullname,
        username,
        role,
      }
    );

    return {
      $id: user.$id,
      email,
      fullname,
      username,
      role,
      bio: "",
      photoURL: "",
      photoFileId: "",
    };
  } catch (error) {
    console.log("Signup Error:", error);
    throw error;
  }
},

  async signIn(email: string, password: string) {
    try {
         try {
      await account.getSession("current");
      await account.deleteSession("current"); // delete only if session exists
    } catch {
      // No session OR guest → ignore
    }
      return await account.createEmailPasswordSession(email, password);
    } catch (error) {
      throw error;
    }
  },

  async signOut() {
    try {
       if(account){
        account.deleteSession("current")
      }
      console.log("User signed out successfully");
    } catch (error) {
      console.error("Signout error:", error);
      throw error;
    }
  },
};

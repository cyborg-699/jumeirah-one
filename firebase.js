/* Firebase bridge: loads the SDK and exposes window.JPFB to app.js. */
    (async function () {
      var V = "10.14.1", B = "https://www.gstatic.com/firebasejs/" + V + "/";
      try {
        var mods = await Promise.all([import(B + "firebase-app.js"), import(B + "firebase-auth.js"), import(B + "firebase-firestore.js"), import(B + "firebase-functions.js")]);
        var A = mods[0], Au = mods[1], F = mods[2], CF = mods[3];
        var firebaseConfig = {
          apiKey: "AIzaSyDXVPEeAO6TyoR25Vst0gpMcgCScyOx004",
          authDomain: "jumeira-2-0.firebaseapp.com",
          projectId: "jumeira-2-0",
          storageBucket: "jumeira-2-0.firebasestorage.app",
          messagingSenderId: "950198022336",
          appId: "1:950198022336:web:15ea86e7014196f042bd25"
        };
        var app = A.initializeApp(firebaseConfig), auth = Au.getAuth(app), db = F.getFirestore(app);
        // Privileged account provisioning is performed by a callable Cloud Function,
        // never by creating Auth users from the browser.
        var functions = CF.getFunctions(app, "us-central1");
        var list = function (snap) { return snap.docs.map(function (d) { return Object.assign({ _id: d.id }, d.data()); }); };
        window.JPFB = {
          ready: true,
          onAuth: function (cb) { return Au.onAuthStateChanged(auth, function (u) { cb(u ? { uid: u.uid, email: u.email, displayName: u.displayName || "", photoURL: u.photoURL || "", providerId: (u.providerData && u.providerData[0] && u.providerData[0].providerId) || "password" } : null); }); },
          signIn: function (e, p) { return Au.signInWithEmailAndPassword(auth, e, p); },
          createAccount: function (e, p) { return Au.createUserWithEmailAndPassword(auth, e, p); },
          signInProvider: function (kind) {
            var provider;
            if (kind === "google") { provider = new Au.GoogleAuthProvider(); provider.setCustomParameters({ prompt: "select_account" }); }
            else if (kind === "apple") { provider = new Au.OAuthProvider("apple.com"); provider.addScope("email"); provider.addScope("name"); }
            else if (kind === "microsoft") { provider = new Au.OAuthProvider("microsoft.com"); provider.addScope("email"); }
            else if (kind === "facebook") { provider = new Au.FacebookAuthProvider(); provider.addScope("email"); }
            else return Promise.reject(new Error("Unsupported sign-in provider."));
            return Au.signInWithPopup(auth, provider);
          },
          signOut: function () { return Au.signOut(auth); },
          resetPassword: function (e) { return Au.sendPasswordResetEmail(auth, e); },
          getProfile: async function (uid) { var s = await F.getDoc(F.doc(db, "users", uid)); return s.exists() ? s.data() : null; },
          getGuestProfile: async function (uid) { var s = await F.getDoc(F.doc(db, "guestProfiles", uid)); return s.exists() ? s.data() : null; },
          saveGuestProfile: function (uid, data) { return F.setDoc(F.doc(db, "guestProfiles", uid), Object.assign({}, data, { uid: uid, updatedAt: new Date().toISOString() }), { merge: true }); },
          getTeamRequest: async function (uid) { var s = await F.getDoc(F.doc(db, "teamRequests", uid)); return s.exists() ? Object.assign({ uid: s.id }, s.data()) : null; },
          createTeamRequest: async function (uid, data) {
            var ref = F.doc(db, "teamRequests", uid), existing = await F.getDoc(ref);
            if (existing.exists() && existing.data().status === "pending") return existing.data();
            var payload = Object.assign({}, data, { uid: uid, status: "pending", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
            await F.setDoc(ref, payload, { merge: true }); return payload;
          },
          subscribeTeamRequests: function (cb, err) { return F.onSnapshot(F.query(F.collection(db, "teamRequests"), F.orderBy("createdAt", "desc"), F.limit(200)), function (snap) { cb(snap.docs.map(function (d) { return Object.assign({ uid: d.id }, d.data()); })); }, err); },
          approveTeamRequest: function (uid, request, approver) {
            var batch = F.writeBatch(db), userRef = F.doc(db, "users", uid), requestRef = F.doc(db, "teamRequests", uid), approvedAt = new Date().toISOString();
            batch.set(userRef, { uid: uid, name: request.name || "", email: request.email || "", role: request.requestedRole, active: true, approvedAt: approvedAt, approvedBy: approver.uid || "", createdAt: request.createdAt || approvedAt }, { merge: true });
            batch.update(requestRef, { status: "approved", approvedRole: request.requestedRole, approvedAt: approvedAt, approvedBy: approver.uid || "", updatedAt: approvedAt });
            return batch.commit();
          },
          rejectTeamRequest: function (uid, approver) { return F.updateDoc(F.doc(db, "teamRequests", uid), { status: "rejected", reviewedAt: new Date().toISOString(), reviewedBy: approver.uid || "" }); },
          createBooking: function (b) { return F.setDoc(F.doc(db, "bookings", b.reference), b); },
          updateBooking: function (id, patch) { return F.updateDoc(F.doc(db, "bookings", id), patch); },
          subscribeBookings: function (cb, err) { return F.onSnapshot(F.query(F.collection(db, "bookings"), F.orderBy("createdAt", "desc"), F.limit(500)), function (s) { cb(list(s)); }, err); },
          createEnquiry: function (e) { return F.setDoc(F.doc(db, "enquiries", e.id), e); },
          updateEnquiry: function (id, patch) { return F.updateDoc(F.doc(db, "enquiries", id), patch); },
          subscribeEnquiries: function (cb, err) { return F.onSnapshot(F.query(F.collection(db, "enquiries"), F.orderBy("createdAt", "desc"), F.limit(500)), function (s) { cb(list(s)); }, err); },
          subscribeUsers: function (cb, err) { return F.onSnapshot(F.collection(db, "users"), function (s) { cb(s.docs.map(function (d) { return Object.assign({ uid: d.id }, d.data()); })); }, err); },
          createStaffUser: function (u) {
            // The callable function checks the caller's active profile and role on
            // the server before using the Firebase Admin SDK to create the account.
            var create = CF.httpsCallable(functions, "createTeamMember");
            return create({ name: u.name, email: u.email, role: u.role, password: u.password }).then(function (result) {
              return result.data && result.data.uid;
            });
          },
          updateUser: function (uid, patch) { return F.updateDoc(F.doc(db, "users", uid), patch); },
          getRates: async function () { var s = await F.getDoc(F.doc(db, "settings", "rates")); return s.exists() ? s.data().rates : null; },
          saveRates: function (rates) { return F.setDoc(F.doc(db, "settings", "rates"), { rates: rates, updatedAt: new Date().toISOString() }); },
          getPhotos: async function () { var s = await F.getDoc(F.doc(db, "settings", "photos")); return s.exists() ? s.data().photos : null; },
          savePhotos: function (photos) { return F.setDoc(F.doc(db, "settings", "photos"), { photos: JSON.parse(JSON.stringify(photos)), updatedAt: new Date().toISOString() }); },
          getImage: async function (id) { var s = await F.getDoc(F.doc(db, "settings", id)); return s.exists() ? s.data().src : ""; },
          saveImage: function (id, src) { return F.setDoc(F.doc(db, "settings", id), { kind: "image", src: src, createdAt: new Date().toISOString() }); },
          deleteImage: function (id) { return F.deleteDoc(F.doc(db, "settings", id)); },
          logActivity: function (e) { return F.addDoc(F.collection(db, "activity"), e); },
          subscribeActivity: function (cb, err) { return F.onSnapshot(F.query(F.collection(db, "activity"), F.orderBy("at", "desc"), F.limit(200)), function (s) { cb(list(s)); }, err); }
        };
        window.dispatchEvent(new Event("jpfb-ready"));
      } catch (e) {
        console.warn("Firebase could not load; running offline.", e);
        window.JPFB_FAILED = true; window.dispatchEvent(new Event("jpfb-failed"));
      }
    })();
  

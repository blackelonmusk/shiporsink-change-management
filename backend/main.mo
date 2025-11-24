import AccessControl "authorization/access-control";
import Principal "mo:base/Principal";
import OrderedMap "mo:base/OrderedMap";
import Debug "mo:base/Debug";
import Time "mo:base/Time";
import Array "mo:base/Array";
import Iter "mo:base/Iter";
import Text "mo:base/Text";

actor {
  // Initialize the user system state
  let accessControlState = AccessControl.initState();

  // Initialize auth (first caller becomes admin, others become users)
  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    // Admin-only check happens inside
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public type UserProfile = {
    name : Text;
    // Other user metadata if needed
  };

  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);
  var userProfiles = principalMap.empty<UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };
    principalMap.get(userProfiles, caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Debug.trap("Unauthorized: Can only view your own profile");
    };
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  // Project Management Types
  public type ProjectId = Nat;
  public type StakeholderId = Nat;

  public type ProjectStatus = {
    #active;
    #completed;
    #onHold;
    #cancelled;
  };

  public type Project = {
    id : ProjectId;
    name : Text;
    description : Text;
    status : ProjectStatus;
    createdAt : Time.Time;
    updatedAt : Time.Time;
    owner : Principal;
    overallRating : Nat;
  };

  public type Stakeholder = {
    id : StakeholderId;
    name : Text;
    role : Text;
    engagementScore : Nat;
    performanceScore : Nat;
    comments : Text;
  };

  public type ProjectAnalytics = {
    riskAssessment : Nat;
    trajectoryTrend : [Nat];
    engagementLevel : Nat;
  };

  // Project Storage
  transient let projectMap = OrderedMap.Make<ProjectId>(func(a : ProjectId, b : ProjectId) : { #less; #equal; #greater } { if (a < b) #less else if (a > b) #greater else #equal });
  var projects = projectMap.empty<Project>();

  // Stakeholder Storage
  transient let stakeholderMap = OrderedMap.Make<ProjectId>(func(a : ProjectId, b : ProjectId) : { #less; #equal; #greater } { if (a < b) #less else if (a > b) #greater else #equal });
  var stakeholders = stakeholderMap.empty<[Stakeholder]>();

  // Project ID Counter
  var nextProjectId : ProjectId = 1;
  var nextStakeholderId : StakeholderId = 1;

  // Project Management Functions
  public shared ({ caller }) func createProject(name : Text, description : Text) : async ProjectId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can create projects");
    };

    let projectId = nextProjectId;
    nextProjectId += 1;

    let project : Project = {
      id = projectId;
      name;
      description;
      status = #active;
      createdAt = Time.now();
      updatedAt = Time.now();
      owner = caller;
      overallRating = 0;
    };

    projects := projectMap.put(projects, projectId, project);
    stakeholders := stakeholderMap.put(stakeholders, projectId, []);
    projectId;
  };

  public query ({ caller }) func getProject(projectId : ProjectId) : async ?Project {
    let project = projectMap.get(projects, projectId);
    switch (project) {
      case (null) { null };
      case (?p) {
        if (p.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only view your own projects");
        };
        ?p;
      };
    };
  };

  public query ({ caller }) func getUserProjects() : async [Project] {
    let userProjects = Array.filter<Project>(
      Iter.toArray(projectMap.vals(projects)),
      func(p : Project) : Bool {
        p.owner == caller;
      },
    );
    userProjects;
  };

  public shared ({ caller }) func updateProject(projectId : ProjectId, name : Text, description : Text, status : ProjectStatus) : async () {
    let project = projectMap.get(projects, projectId);
    switch (project) {
      case (null) { Debug.trap("Project not found") };
      case (?p) {
        if (p.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only update your own projects");
        };

        let updatedProject : Project = {
          id = p.id;
          name;
          description;
          status;
          createdAt = p.createdAt;
          updatedAt = Time.now();
          owner = p.owner;
          overallRating = p.overallRating;
        };

        projects := projectMap.put(projects, projectId, updatedProject);
      };
    };
  };

  public shared ({ caller }) func deleteProject(projectId : ProjectId) : async () {
    let project = projectMap.get(projects, projectId);
    switch (project) {
      case (null) { Debug.trap("Project not found") };
      case (?p) {
        if (p.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only delete your own projects");
        };

        projects := projectMap.delete(projects, projectId);
        stakeholders := stakeholderMap.delete(stakeholders, projectId);
      };
    };
  };

  // Stakeholder Management Functions
  public shared ({ caller }) func addStakeholder(projectId : ProjectId, name : Text, role : Text) : async StakeholderId {
    let project = projectMap.get(projects, projectId);
    switch (project) {
      case (null) { Debug.trap("Project not found") };
      case (?p) {
        if (p.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only modify your own projects");
        };

        let stakeholderId = nextStakeholderId;
        nextStakeholderId += 1;

        let stakeholder : Stakeholder = {
          id = stakeholderId;
          name;
          role;
          engagementScore = 0;
          performanceScore = 0;
          comments = "";
        };

        let projectStakeholders = switch (stakeholderMap.get(stakeholders, projectId)) {
          case (null) { [] };
          case (?s) { s };
        };

        let updatedStakeholders = Array.append(projectStakeholders, [stakeholder]);
        stakeholders := stakeholderMap.put(stakeholders, projectId, updatedStakeholders);
        stakeholderId;
      };
    };
  };

  public shared ({ caller }) func updateStakeholder(projectId : ProjectId, stakeholderId : StakeholderId, engagementScore : Nat, performanceScore : Nat, comments : Text) : async () {
    let project = projectMap.get(projects, projectId);
    switch (project) {
      case (null) { Debug.trap("Project not found") };
      case (?p) {
        if (p.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only modify your own projects");
        };

        let projectStakeholders = switch (stakeholderMap.get(stakeholders, projectId)) {
          case (null) { Debug.trap("Stakeholders not found") };
          case (?s) { s };
        };

        let updatedStakeholders = Array.map<Stakeholder, Stakeholder>(
          projectStakeholders,
          func(s : Stakeholder) : Stakeholder {
            if (s.id == stakeholderId) {
              {
                id = s.id;
                name = s.name;
                role = s.role;
                engagementScore;
                performanceScore;
                comments;
              };
            } else {
              s;
            };
          },
        );

        stakeholders := stakeholderMap.put(stakeholders, projectId, updatedStakeholders);
      };
    };
  };

  public shared ({ caller }) func removeStakeholder(projectId : ProjectId, stakeholderId : StakeholderId) : async () {
    let project = projectMap.get(projects, projectId);
    switch (project) {
      case (null) { Debug.trap("Project not found") };
      case (?p) {
        if (p.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only modify your own projects");
        };

        let projectStakeholders = switch (stakeholderMap.get(stakeholders, projectId)) {
          case (null) { Debug.trap("Stakeholders not found") };
          case (?s) { s };
        };

        let updatedStakeholders = Array.filter<Stakeholder>(
          projectStakeholders,
          func(s : Stakeholder) : Bool {
            s.id != stakeholderId;
          },
        );

        stakeholders := stakeholderMap.put(stakeholders, projectId, updatedStakeholders);
      };
    };
  };

  public query ({ caller }) func getStakeholders(projectId : ProjectId) : async [Stakeholder] {
    let project = projectMap.get(projects, projectId);
    switch (project) {
      case (null) { Debug.trap("Project not found") };
      case (?p) {
        if (p.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only view your own projects");
        };

        switch (stakeholderMap.get(stakeholders, projectId)) {
          case (null) { [] };
          case (?s) { s };
        };
      };
    };
  };

  // Analytics Functions
  public query ({ caller }) func getProjectAnalytics(projectId : ProjectId) : async ProjectAnalytics {
    let project = projectMap.get(projects, projectId);
    switch (project) {
      case (null) { Debug.trap("Project not found") };
      case (?p) {
        if (p.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only view your own projects");
        };

        let projectStakeholders = switch (stakeholderMap.get(stakeholders, projectId)) {
          case (null) { [] };
          case (?s) { s };
        };

        let totalEngagement = Array.foldLeft<Stakeholder, Nat>(
          projectStakeholders,
          0,
          func(acc : Nat, s : Stakeholder) : Nat {
            acc + s.engagementScore;
          },
        );

        let riskAssessment = if (totalEngagement < 50) { 100 } else if (totalEngagement < 100) { 75 } else if (totalEngagement < 150) { 50 } else { 25 };

        let analytics : ProjectAnalytics = {
          riskAssessment;
          trajectoryTrend = [totalEngagement];
          engagementLevel = totalEngagement;
        };

        analytics;
      };
    };
  };
};

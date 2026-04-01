import Map "mo:core/Map";
import Set "mo:core/Set";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";

module {
  type OldBook = {
    isbn : Text;
    title : Text;
    author : Text;
    publisher : Text;
    year : Text;
    coverUrl : Text;
    description : Text;
  };

  type OldUserProfile = {
    name : Text;
  };

  type OldActor = {
    accessControlState : AccessControl.AccessControlState;
    userBooks : Map.Map<Principal, Set.Set<OldBook>>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
  };

  type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    userBooks : Map.Map<Principal, Set.Set<OldBook>>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    libraryAuthorized : Map.Map<Principal, Set.Set<Principal>>;
    libraryLinks : Map.Map<Principal, Principal>;
  };

  public func run(old : OldActor) : NewActor {
    { old with libraryAuthorized = Map.empty<Principal, Set.Set<Principal>>(); libraryLinks = Map.empty<Principal, Principal>() };
  };
};
